import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private audit: AuditService,
  ) {}

  async login(email: string, password: string, ip?: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.status === 'SUSPENDED' || user.status === 'INACTIVE') {
      throw new UnauthorizedException('Your account is not active. Contact your administrator.');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid email or password');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), status: 'ACTIVE' },
    });
    await this.audit.log({
      userId: user.id,
      action: 'LOGIN',
      entityType: 'User',
      entityId: user.id,
      entityName: user.name,
      ipAddress: ip,
    });

    return this.issueToken(user);
  }

  async acceptInvitation(token: string, name: string, password: string) {
    const invitation = await this.prisma.invitation.findUnique({ where: { token } });
    if (!invitation || invitation.accepted) {
      throw new BadRequestException('Invitation is invalid or already used');
    }
    if (invitation.expiresAt < new Date()) {
      throw new BadRequestException('Invitation has expired');
    }
    const existing = await this.prisma.user.findUnique({ where: { email: invitation.email } });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = existing
      ? await this.prisma.user.update({
          where: { id: existing.id },
          data: { name, passwordHash, status: 'ACTIVE', role: invitation.role },
        })
      : await this.prisma.user.create({
          data: {
            email: invitation.email,
            name,
            passwordHash,
            role: invitation.role,
            department: invitation.department,
            designation: invitation.designation,
            status: 'ACTIVE',
          },
        });

    // grant access to the projects the inviter selected
    for (const projectId of invitation.projectIds) {
      await this.prisma.projectMember.upsert({
        where: { projectId_userId: { projectId, userId: user.id } },
        update: {},
        create: { projectId, userId: user.id },
      });
    }

    await this.prisma.invitation.update({
      where: { id: invitation.id },
      data: { accepted: true },
    });

    return this.issueToken(user);
  }

  async getInvitation(token: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token },
      select: { email: true, name: true, role: true, accepted: true, expiresAt: true },
    });
    if (!invitation) throw new BadRequestException('Invitation not found');
    return invitation;
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, employeeId: true, name: true, email: true, role: true, status: true,
        department: true, designation: true, country: true, timezone: true,
        avatarUrl: true, dashboardWidgets: true, themePreference: true, language: true,
        reportingTo: { select: { id: true, name: true } },
      },
    });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  private issueToken(user: { id: string; email: string; role: string; name: string }) {
    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    return {
      accessToken: this.jwt.sign(payload),
      user: { id: user.id, email: user.email, role: user.role, name: user.name },
    };
  }
}
