import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { LoginDto, RegisterDto, AcceptInviteDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private audit: AuditService,
  ) {}

  async login(dto: LoginDto, ip?: string) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid email or password');
    if (user.status !== 'ACTIVE' && user.status !== 'INVITED') {
      throw new UnauthorizedException('Account is not active');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), status: 'ACTIVE' },
    });

    await this.audit.log({
      action: 'LOGIN',
      entityType: 'User',
      entityId: user.id,
      userId: user.id,
      ipAddress: ip,
    });

    return this.tokenResponse(user);
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) throw new BadRequestException('Email already registered');

    const count = await this.prisma.user.count();
    const role = count === 0 ? UserRole.SUPER_ADMIN : UserRole.EMPLOYEE;
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        name: dto.name,
        passwordHash,
        role,
        status: 'ACTIVE',
        department: dto.department,
        designation: dto.designation,
      },
    });

    await this.prisma.dashboardPreference.create({
      data: {
        userId: user.id,
        widgets: [
          'totalProjects',
          'activeProjects',
          'totalTasks',
          'pendingTasks',
          'overdueTasks',
          'todaysTasks',
          'highPriorityTasks',
          'recentActivities',
          'upcomingDeadlines',
          'projectProgressChart',
          'priorityDistributionChart',
        ],
      },
    });

    return this.tokenResponse(user);
  }

  async acceptInvite(dto: AcceptInviteDto) {
    const invite = await this.prisma.invitation.findUnique({ where: { token: dto.token } });
    if (!invite || invite.status !== 'PENDING') {
      throw new BadRequestException('Invalid or expired invitation');
    }
    if (invite.expiresAt < new Date()) {
      await this.prisma.invitation.update({
        where: { id: invite.id },
        data: { status: 'EXPIRED' },
      });
      throw new BadRequestException('Invitation expired');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.upsert({
      where: { email: invite.email.toLowerCase() },
      update: {
        name: dto.name,
        passwordHash,
        role: invite.role,
        status: 'ACTIVE',
      },
      create: {
        email: invite.email.toLowerCase(),
        name: dto.name,
        passwordHash,
        role: invite.role,
        status: 'ACTIVE',
      },
    });

    await this.prisma.invitation.update({
      where: { id: invite.id },
      data: { status: 'ACCEPTED', acceptedAt: new Date() },
    });

    await this.prisma.dashboardPreference.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        widgets: [
          'totalTasks',
          'pendingTasks',
          'overdueTasks',
          'todaysTasks',
          'personalPerformance',
          'upcomingDeadlines',
        ],
      },
    });

    return this.tokenResponse(user);
  }

  async me(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        department: true,
        designation: true,
        country: true,
        timezone: true,
        profilePicture: true,
        employeeId: true,
        reportingManagerId: true,
        twoFactorEnabled: true,
        createdAt: true,
        lastLoginAt: true,
        dashboardPrefs: true,
      },
    });
  }

  private tokenResponse(user: { id: string; email: string; role: string; name: string }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role as UserRole,
      name: user.name,
    };
    return {
      accessToken: this.jwt.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}
