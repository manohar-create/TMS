import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEntityDto, UpdateEntityDto } from './dto/entity.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class EntitiesService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findByProject(projectId: string) {
    return this.prisma.entity.findMany({
      where: { projectId },
      include: {
        owner: { select: { id: true, name: true } },
        children: true,
        _count: { select: { tasks: true, members: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, name: true, code: true } },
        parent: { select: { id: true, name: true } },
        children: true,
        owner: { select: { id: true, name: true, email: true } },
        members: { include: { user: { select: { id: true, name: true, email: true } } } },
        attachments: true,
        _count: { select: { tasks: true } },
      },
    });
    if (!entity) throw new NotFoundException('Entity not found');
    return entity;
  }

  async create(dto: CreateEntityDto, actorId: string) {
    const [nameExists, codeExists] = await Promise.all([
      this.prisma.entity.findUnique({
        where: { projectId_name: { projectId: dto.projectId, name: dto.name } },
      }),
      this.prisma.entity.findUnique({
        where: { projectId_code: { projectId: dto.projectId, code: dto.code } },
      }),
    ]);
    if (nameExists) throw new ConflictException('Entity name already exists in this project');
    if (codeExists) throw new ConflictException('Entity code already exists in this project');

    const { employeeIds, startDate, endDate, ...rest } = dto;
    const entity = await this.prisma.entity.create({
      data: {
        ...rest,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        members: employeeIds?.length
          ? { create: employeeIds.map((userId) => ({ userId })) }
          : undefined,
      },
    });

    await this.audit.log({
      userId: actorId,
      action: 'CREATE',
      entityType: 'Entity',
      entityId: entity.id,
      newValue: entity,
    });

    return entity;
  }

  async update(id: string, dto: UpdateEntityDto, actorId: string) {
    const existing = await this.prisma.entity.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Entity not found');

    if (dto.name && dto.name !== existing.name) {
      const nameExists = await this.prisma.entity.findUnique({
        where: { projectId_name: { projectId: existing.projectId, name: dto.name } },
      });
      if (nameExists) throw new ConflictException('Entity name already exists');
    }

    const { employeeIds, startDate, endDate, ...rest } = dto;
    const entity = await this.prisma.entity.update({
      where: { id },
      data: {
        ...rest,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      },
    });

    if (employeeIds) {
      await this.prisma.entityMember.deleteMany({ where: { entityId: id } });
      await this.prisma.entityMember.createMany({
        data: employeeIds.map((userId) => ({ entityId: id, userId })),
      });
    }

    await this.audit.log({
      userId: actorId,
      action: 'UPDATE',
      entityType: 'Entity',
      entityId: id,
      oldValue: existing,
      newValue: entity,
    });

    return entity;
  }

  async remove(id: string, actorId: string) {
    const entity = await this.prisma.entity.findUnique({ where: { id } });
    if (!entity) throw new NotFoundException('Entity not found');

    await this.prisma.entity.delete({ where: { id } });
    await this.audit.log({
      userId: actorId,
      action: 'DELETE',
      entityType: 'Entity',
      entityId: id,
      oldValue: entity,
    });
    return { message: 'Entity deleted' };
  }
}
