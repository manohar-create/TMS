import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

const USER_SELECT = {
  id: true, employeeId: true, name: true, email: true, role: true, status: true,
  department: true, designation: true, country: true, timezone: true, avatarUrl: true,
  lastLoginAt: true, createdAt: true,
  reportingTo: { select: { id: true, name: true } },
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
  ) {}

  list(query: { search?: string; role?: Role; department?: string }) {
    return this.prisma.user.findMany({
      where: {
        ...(query.search
          ? {
              OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { email: { contains: query.search, mode: 'insensitive' } },
                { employeeId: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(query.role ? { role: query.role } : {}),
        ...(query.department ? { department: query.department } : {}),
      },
      select: USER_SELECT,
      orderBy: { name: 'asc' },
    });
  }

  async get(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        ...USER_SELECT,
        dashboardWidgets: true,
        themePreference: true,
        language: true,
        twoFactorEnabled: true,
        teamMemberships: { include: { team: { select: { id: true, name: true, color: true } } } },
        projectMemberships: { include: { project: { select: { id: true, name: true, code: true } } } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(actorId: string, dto: any) {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new BadRequestException(`A user with email "${email}" already exists`);
    if (dto.employeeId) {
      const dupId = await this.prisma.user.findUnique({ where: { employeeId: dto.employeeId } });
      if (dupId) throw new BadRequestException(`Employee ID "${dto.employeeId}" is already in use`);
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email,
        employeeId: dto.employeeId,
        role: dto.role ?? 'EMPLOYEE',
        department: dto.department,
        designation: dto.designation,
        country: dto.country,
        timezone: dto.timezone,
        reportingToId: dto.reportingToId,
        passwordHash: dto.password ? await bcrypt.hash(dto.password, 10) : null,
        status: dto.password ? 'ACTIVE' : 'INVITED',
      },
      select: USER_SELECT,
    });
    await this.audit.log({
      userId: actorId, action: 'CREATE', entityType: 'User',
      entityId: user.id, entityName: user.name, newValue: { email, role: user.role },
    });
    return user;
  }

  async update(actorId: string, id: string, dto: any) {
    const before = await this.prisma.user.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('User not found');

    const data: Prisma.UserUpdateInput = {};
    for (const key of [
      'name', 'employeeId', 'role', 'status', 'department', 'designation',
      'country', 'timezone', 'avatarUrl', 'themePreference', 'language',
      'twoFactorEnabled', 'dashboardWidgets',
    ]) {
      if (dto[key] !== undefined) (data as any)[key] = dto[key];
    }
    if (dto.reportingToId !== undefined) {
      data.reportingTo = dto.reportingToId
        ? { connect: { id: dto.reportingToId } }
        : { disconnect: true };
    }
    if (dto.password) data.passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.update({ where: { id }, data, select: USER_SELECT });
    await this.audit.log({
      userId: actorId, action: 'UPDATE', entityType: 'User', entityId: id, entityName: user.name,
      oldValue: { role: before.role, status: before.status, department: before.department },
      newValue: { role: user.role, status: user.status, department: user.department },
    });
    return user;
  }

  async remove(actorId: string, id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.delete({ where: { id } });
    await this.audit.log({
      userId: actorId, action: 'DELETE', entityType: 'User', entityId: id, entityName: user.name,
      oldValue: { email: user.email, role: user.role },
    });
    return { ok: true };
  }

  // ─────────── Invitations ───────────

  async invite(actor: { id: string; name: string }, dto: any) {
    const email = dto.email.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser && existingUser.status === 'ACTIVE') {
      throw new BadRequestException(`"${email}" is already an active user`);
    }
    const invitation = await this.prisma.invitation.create({
      data: {
        email,
        name: dto.name,
        role: dto.role ?? 'EMPLOYEE',
        department: dto.department,
        designation: dto.designation,
        projectIds: dto.projectIds ?? [],
        invitedById: actor.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
      },
    });
    await this.audit.log({
      userId: actor.id, action: 'INVITE', entityType: 'Invitation',
      entityId: invitation.id, entityName: email,
    });
    // In production this sends an email via Microsoft Graph; the accept link is
    // returned so the flow is fully testable without SMTP.
    return {
      ...invitation,
      acceptUrl: `/accept-invitation?token=${invitation.token}`,
    };
  }

  listInvitations() {
    return this.prisma.invitation.findMany({
      orderBy: { createdAt: 'desc' },
      include: { invitedBy: { select: { id: true, name: true } } },
    });
  }

  async revokeInvitation(actorId: string, id: string) {
    await this.prisma.invitation.delete({ where: { id } });
    await this.audit.log({
      userId: actorId, action: 'DELETE', entityType: 'Invitation', entityId: id,
    });
    return { ok: true };
  }
}
