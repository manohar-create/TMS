import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateEntityDto, UpdateEntityDto } from './dto';

@Injectable()
export class EntitiesService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll(projectId?: string) {
    return this.prisma.entity.findMany({
      where: projectId ? { projectId } : undefined,
      orderBy: { name: 'asc' },
      include: {
        project: { select: { id: true, name: true, code: true } },
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { tasks: true, members: true } },
      },
    });
  }

  async findOne(id: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id },
      include: {
        project: true,
        owner: { select: { id: true, name: true, email: true } },
        members: true,
        attachments: true,
      },
    });
    if (!entity) throw new NotFoundException('Entity not found');
    return entity;
  }

  async create(dto: CreateEntityDto, actorId: string) {
    const nameDup = await this.prisma.entity.findUnique({
      where: { projectId_name: { projectId: dto.projectId, name: dto.name } },
    });
    if (nameDup) throw new BadRequestException('Entity name already exists in this project');

    const codeDup = await this.prisma.entity.findUnique({
      where: { projectId_code: { projectId: dto.projectId, code: dto.code } },
    });
    if (codeDup) throw new BadRequestException('Entity code already exists in this project');

    const entity = await this.prisma.entity.create({
      data: {
        name: dto.name,
        code: dto.code,
        projectId: dto.projectId,
        country: dto.country,
        timezone: dto.timezone || 'UTC',
        currency: dto.currency || 'USD',
        language: dto.language || 'en',
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        status: dto.status || 'ACTIVE',
        ownerId: dto.ownerId,
        description: dto.description,
        notes: dto.notes,
        members: dto.memberIds?.length
          ? { create: dto.memberIds.map((userId) => ({ userId })) }
          : undefined,
      },
    });

    await this.audit.log({
      action: 'CREATE',
      entityType: 'Entity',
      entityId: entity.id,
      userId: actorId,
      newValue: { name: entity.name, code: entity.code },
    });

    return this.findOne(entity.id);
  }

  async update(id: string, dto: UpdateEntityDto, actorId: string) {
    const existing = await this.findOne(id);
    if (dto.name) {
      const dup = await this.prisma.entity.findFirst({
        where: {
          projectId: existing.projectId,
          name: dto.name,
          NOT: { id },
        },
      });
      if (dup) throw new BadRequestException('Entity name already exists in this project');
    }
    if (dto.code) {
      const dup = await this.prisma.entity.findFirst({
        where: {
          projectId: existing.projectId,
          code: dto.code,
          NOT: { id },
        },
      });
      if (dup) throw new BadRequestException('Entity code already exists in this project');
    }

    await this.prisma.entity.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        country: dto.country,
        timezone: dto.timezone,
        currency: dto.currency,
        language: dto.language,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        status: dto.status,
        ownerId: dto.ownerId,
        description: dto.description,
        notes: dto.notes,
      },
    });

    await this.audit.log({
      action: 'UPDATE',
      entityType: 'Entity',
      entityId: id,
      userId: actorId,
      oldValue: existing,
      newValue: dto,
    });

    return this.findOne(id);
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);
    await this.prisma.entity.delete({ where: { id } });
    await this.audit.log({
      action: 'DELETE',
      entityType: 'Entity',
      entityId: id,
      userId: actorId,
    });
    return { success: true };
  }
}
