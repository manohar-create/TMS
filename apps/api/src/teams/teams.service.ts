import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

const TEAM_INCLUDE = {
  manager: { select: { id: true, name: true, avatarUrl: true } },
  project: { select: { id: true, name: true, code: true } },
  members: {
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, designation: true } } },
  },
  _count: { select: { tasks: true } },
} satisfies Prisma.TeamInclude;

@Injectable()
export class TeamsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
  ) {}

  list(user: AuthUser) {
    // Admins and managers see all teams; others see teams they belong to or manage
    const where: Prisma.TeamWhereInput =
      user.role === 'SUPER_ADMIN' || user.role === 'MANAGER'
        ? {}
        : { OR: [{ managerId: user.id }, { members: { some: { userId: user.id } } }] };
    return this.prisma.team.findMany({ where, include: TEAM_INCLUDE, orderBy: { name: 'asc' } });
  }

  async get(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        ...TEAM_INCLUDE,
        tasks: {
          where: { archived: false },
          include: {
            assignee: { select: { id: true, name: true, avatarUrl: true } },
            createdBy: { select: { id: true, name: true } },
            _count: { select: { comments: true, attachments: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async create(user: AuthUser, dto: any) {
    const dup = await this.prisma.team.findFirst({
      where: { name: { equals: dto.name, mode: 'insensitive' } },
    });
    if (dup) throw new BadRequestException(`A team named "${dto.name}" already exists`);

    const team = await this.prisma.team.create({
      data: {
        name: dto.name,
        description: dto.description,
        managerId: dto.managerId ?? user.id,
        projectId: dto.projectId,
        color: dto.color,
        status: dto.status ?? 'ACTIVE',
        members: {
          create: (dto.memberIds ?? []).map((userId: string) => ({ userId })),
        },
      },
      include: TEAM_INCLUDE,
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'Team', entityId: team.id, entityName: team.name,
    });
    await this.notifications.notifyMany(
      (dto.memberIds ?? []).filter((id: string) => id !== user.id),
      { type: 'SYSTEM', title: `You were added to team "${team.name}"`, link: `/teams/${team.id}` },
    );
    return team;
  }

  async update(user: AuthUser, id: string, dto: any) {
    const before = await this.prisma.team.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('Team not found');

    if (dto.memberIds) {
      await this.prisma.teamMember.deleteMany({ where: { teamId: id, userId: { notIn: dto.memberIds } } });
      for (const userId of dto.memberIds) {
        await this.prisma.teamMember.upsert({
          where: { teamId_userId: { teamId: id, userId } },
          update: {},
          create: { teamId: id, userId },
        });
      }
    }
    const team = await this.prisma.team.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        managerId: dto.managerId,
        projectId: dto.projectId,
        color: dto.color,
        status: dto.status,
      },
      include: TEAM_INCLUDE,
    });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'Team', entityId: id, entityName: team.name,
    });
    return team;
  }

  async remove(user: AuthUser, id: string) {
    const team = await this.prisma.team.findUnique({ where: { id } });
    if (!team) throw new NotFoundException('Team not found');
    await this.prisma.team.delete({ where: { id } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entityType: 'Team', entityId: id, entityName: team.name,
    });
    return { ok: true };
  }
}
