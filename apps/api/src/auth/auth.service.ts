import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterOrganizationDto } from './dto/register-organization.dto';
import { AcceptInvitationDto } from './dto/accept-invitation.dto';
import { slugify } from '../common/utils/slugify';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private async signToken(userId: string) {
    return this.jwt.signAsync({ sub: userId });
  }

  private sanitizeUser(user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    organizationId: string;
    profilePictureUrl: string | null;
    designation: string | null;
    departmentId: string | null;
  }) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      profilePictureUrl: user.profilePictureUrl,
      designation: user.designation,
      departmentId: user.departmentId,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    const matches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    if (user.status === 'DISABLED') {
      throw new UnauthorizedException('Your account has been disabled.');
    }
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const accessToken = await this.signToken(user.id);
    return { accessToken, user: this.sanitizeUser(user) };
  }

  // Bootstraps a brand-new tenant with its first Super Admin user.
  async registerOrganization(dto: RegisterOrganizationDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new BadRequestException('An account with this email already exists.');
    }

    const baseSlug = slugify(dto.organizationName) || 'organization';
    let slug = baseSlug;
    let suffix = 1;
    while (await this.prisma.organization.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const org = await this.prisma.organization.create({
      data: {
        name: dto.organizationName,
        slug,
        settings: {
          widgets: {
            totalProjects: true,
            activeProjects: true,
            delayedProjects: true,
            completedProjects: true,
            totalTasks: true,
            pendingTasks: true,
            overdueTasks: true,
            todaysTasks: true,
            highPriorityTasks: true,
            teamPerformance: true,
            personalPerformance: true,
          },
          theme: 'system',
        },
      },
    });

    const user = await this.prisma.user.create({
      data: {
        organizationId: org.id,
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: UserRole.SUPER_ADMIN,
        employeeId: 'EMP-0001',
      },
    });

    await this.prisma.taskTemplate.create({
      data: {
        organizationId: org.id,
        name: 'Standard Implementation Lifecycle',
        description: 'Automatically generated for every new project.',
        isDefault: true,
        items: {
          create: [
            { title: 'Kickoff Meeting', order: 1, offsetDaysFromStart: 0, durationDays: 1, defaultPriority: 'HIGH' },
            { title: 'Requirement Gathering', order: 2, offsetDaysFromStart: 1, durationDays: 7, defaultPriority: 'HIGH' },
            { title: 'Configuration', order: 3, offsetDaysFromStart: 8, durationDays: 14, defaultPriority: 'MEDIUM' },
            { title: 'Testing', order: 4, offsetDaysFromStart: 22, durationDays: 7, defaultPriority: 'MEDIUM' },
            { title: 'Training', order: 5, offsetDaysFromStart: 29, durationDays: 5, defaultPriority: 'MEDIUM' },
            { title: 'Go Live', order: 6, offsetDaysFromStart: 34, durationDays: 1, defaultPriority: 'CRITICAL' },
            { title: 'Hypercare', order: 7, offsetDaysFromStart: 35, durationDays: 14, defaultPriority: 'HIGH' },
            { title: 'Closure', order: 8, offsetDaysFromStart: 49, durationDays: 2, defaultPriority: 'LOW' },
          ],
        },
      },
    });

    const accessToken = await this.signToken(user.id);
    return { accessToken, user: this.sanitizeUser(user) };
  }

  async acceptInvitation(dto: AcceptInvitationDto) {
    const invitation = await this.prisma.invitation.findUnique({ where: { token: dto.token } });
    if (!invitation || invitation.status !== 'PENDING') {
      throw new BadRequestException('This invitation is invalid or has already been used.');
    }
    if (invitation.expiresAt < new Date()) {
      await this.prisma.invitation.update({ where: { id: invitation.id }, data: { status: 'EXPIRED' } });
      throw new BadRequestException('This invitation has expired.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const count = await this.prisma.user.count({ where: { organizationId: invitation.organizationId } });

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.upsert({
        where: { email: invitation.email },
        update: { passwordHash, status: 'ACTIVE', role: invitation.role, name: dto.name },
        create: {
          organizationId: invitation.organizationId,
          name: dto.name,
          email: invitation.email,
          passwordHash,
          role: invitation.role,
          departmentId: invitation.departmentId,
          employeeId: `EMP-${String(count + 1).padStart(4, '0')}`,
          status: 'ACTIVE',
        },
      });
      await tx.invitation.update({ where: { id: invitation.id }, data: { status: 'ACCEPTED' } });
      return created;
    });

    const accessToken = await this.signToken(user.id);
    return { accessToken, user: this.sanitizeUser(user) };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { department: true, organization: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return { ...this.sanitizeUser(user), department: user.department, organization: user.organization };
  }
}
