import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

@Injectable()
export class TeamsService {
  constructor(private readonly prisma: PrismaService) {}

  private include() {
    return {
      manager: { select: { id: true, name: true, profilePictureUrl: true } },
      members: { include: { user: { select: { id: true, name: true, profilePictureUrl: true, role: true } } } },
      _count: { select: { tasks: true } },
    } as const;
  }

  async list(organizationId: string) {
    return this.prisma.team.findMany({
      where: { organizationId },
      include: this.include(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(organizationId: string, id: string) {
    const team = await this.prisma.team.findFirst({
      where: { id, organizationId },
      include: this.include(),
    });
    if (!team) throw new NotFoundException('Team not found.');
    return team;
  }

  async create(organizationId: string, dto: CreateTeamDto) {
    const team = await this.prisma.team.create({
      data: {
        organizationId,
        name: dto.name,
        description: dto.description,
        managerId: dto.managerId,
        color: dto.color,
        members: dto.memberIds
          ? { create: dto.memberIds.map((userId) => ({ userId })) }
          : undefined,
      },
      include: this.include(),
    });
    return team;
  }

  async update(organizationId: string, id: string, dto: UpdateTeamDto) {
    await this.findById(organizationId, id);
    return this.prisma.team.update({ where: { id }, data: dto, include: this.include() });
  }

  async addMembers(organizationId: string, id: string, memberIds: string[]) {
    await this.findById(organizationId, id);
    await this.prisma.teamMember.createMany({
      data: memberIds.map((userId) => ({ teamId: id, userId })),
      skipDuplicates: true,
    });
    return this.findById(organizationId, id);
  }

  async removeMember(organizationId: string, id: string, userId: string) {
    await this.findById(organizationId, id);
    await this.prisma.teamMember.deleteMany({ where: { teamId: id, userId } });
    return this.findById(organizationId, id);
  }

  async remove(organizationId: string, id: string, requester: AuthenticatedUser) {
    if (requester.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a Super Admin can delete teams.');
    }
    await this.findById(organizationId, id);
    return this.prisma.team.delete({ where: { id } });
  }
}
