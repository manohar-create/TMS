import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateTeamDto, TeamMembersDto, UpdateTeamDto } from './dto';

@Injectable()
export class TeamsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  findAll() {
    return this.prisma.team.findMany({
      orderBy: { name: 'asc' },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, role: true, department: true } },
          },
        },
        _count: { select: { tasks: true, members: true } },
      },
    });
  }

  async findOne(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, role: true, department: true } },
          },
        },
        tasks: {
          take: 20,
          orderBy: { updatedAt: 'desc' },
          include: {
            assignee: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async create(dto: CreateTeamDto, actorId: string) {
    const exists = await this.prisma.team.findUnique({ where: { name: dto.name } });
    if (exists) throw new BadRequestException('Team name already exists');

    const team = await this.prisma.team.create({
      data: {
        name: dto.name,
        description: dto.description,
        managerId: dto.managerId || actorId,
        color: dto.color || '#2563EB',
        status: dto.status || 'ACTIVE',
        members: dto.memberIds?.length
          ? { create: dto.memberIds.map((userId) => ({ userId })) }
          : undefined,
      },
    });

    await this.audit.log({
      action: 'CREATE',
      entityType: 'Team',
      entityId: team.id,
      userId: actorId,
      newValue: { name: team.name },
    });

    return this.findOne(team.id);
  }

  async update(id: string, dto: UpdateTeamDto, actorId: string) {
    await this.findOne(id);
    if (dto.name) {
      const dup = await this.prisma.team.findFirst({
        where: { name: dto.name, NOT: { id } },
      });
      if (dup) throw new BadRequestException('Team name already exists');
    }

    await this.prisma.team.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        managerId: dto.managerId,
        color: dto.color,
        status: dto.status,
      },
    });

    await this.audit.log({
      action: 'UPDATE',
      entityType: 'Team',
      entityId: id,
      userId: actorId,
      newValue: dto,
    });

    return this.findOne(id);
  }

  async setMembers(id: string, dto: TeamMembersDto, actorId: string) {
    await this.findOne(id);
    await this.prisma.teamMember.deleteMany({ where: { teamId: id } });
    if (dto.userIds.length) {
      await this.prisma.teamMember.createMany({
        data: dto.userIds.map((userId) => ({ teamId: id, userId })),
        skipDuplicates: true,
      });
    }
    await this.audit.log({
      action: 'UPDATE',
      entityType: 'TeamMembers',
      entityId: id,
      userId: actorId,
      newValue: dto,
    });
    return this.findOne(id);
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);
    await this.prisma.team.delete({ where: { id } });
    await this.audit.log({
      action: 'DELETE',
      entityType: 'Team',
      entityId: id,
      userId: actorId,
    });
    return { success: true };
  }
}
