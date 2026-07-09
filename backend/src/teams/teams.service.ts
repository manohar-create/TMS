import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TeamsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll() {
    return this.prisma.team.findMany({
      include: {
        manager: { select: { id: true, name: true } },
        _count: { select: { members: true, tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true, profilePicture: true, department: true } } },
        },
        tasks: {
          where: { isArchived: false },
          include: {
            assignee: { select: { id: true, name: true } },
            project: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async create(dto: CreateTeamDto, actorId: string) {
    const existing = await this.prisma.team.findUnique({ where: { name: dto.name } });
    if (existing) throw new ConflictException('Team name already exists');

    const { memberIds, ...rest } = dto;
    const team = await this.prisma.team.create({
      data: {
        ...rest,
        managerId: dto.managerId || actorId,
        members: memberIds?.length
          ? { create: memberIds.map((userId) => ({ userId })) }
          : { create: [{ userId: actorId }] },
      },
      include: { manager: { select: { id: true, name: true } } },
    });

    await this.audit.log({
      userId: actorId,
      action: 'CREATE',
      entityType: 'Team',
      entityId: team.id,
      newValue: team,
    });

    return team;
  }

  async update(id: string, dto: UpdateTeamDto, actorId: string) {
    const existing = await this.prisma.team.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Team not found');

    const { memberIds, ...rest } = dto;
    const team = await this.prisma.team.update({ where: { id }, data: rest });

    if (memberIds) {
      await this.prisma.teamMember.deleteMany({ where: { teamId: id } });
      await this.prisma.teamMember.createMany({
        data: memberIds.map((userId) => ({ teamId: id, userId })),
      });
    }

    await this.audit.log({
      userId: actorId,
      action: 'UPDATE',
      entityType: 'Team',
      entityId: id,
      oldValue: existing,
      newValue: team,
    });

    return team;
  }

  async remove(id: string, actorId: string) {
    const team = await this.prisma.team.findUnique({ where: { id } });
    if (!team) throw new NotFoundException('Team not found');

    await this.prisma.team.update({ where: { id }, data: { status: 'ARCHIVED' } });
    await this.audit.log({
      userId: actorId,
      action: 'DELETE',
      entityType: 'Team',
      entityId: id,
      oldValue: team,
    });
    return { message: 'Team archived' };
  }
}
