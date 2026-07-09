import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

const ENTITY_INCLUDE = {
  owner: { select: { id: true, name: true, avatarUrl: true } },
  project: { select: { id: true, name: true, code: true, color: true } },
  _count: { select: { tasks: true, attachments: true } },
} satisfies Prisma.EntityInclude;

@Injectable()
export class EntitiesService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  list(query: { projectId?: string; search?: string }) {
    return this.prisma.entity.findMany({
      where: {
        ...(query.projectId ? { projectId: query.projectId } : {}),
        ...(query.search
          ? {
              OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { code: { contains: query.search, mode: 'insensitive' } },
                { country: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: ENTITY_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
  }

  async get(id: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id },
      include: {
        ...ENTITY_INCLUDE,
        tasks: {
          where: { archived: false },
          include: { assignee: { select: { id: true, name: true, avatarUrl: true } } },
          orderBy: { createdAt: 'desc' },
        },
        attachments: { include: { uploadedBy: { select: { id: true, name: true } } } },
      },
    });
    if (!entity) throw new NotFoundException('Entity not found');
    return entity;
  }

  async create(user: AuthUser, dto: any) {
    const dup = await this.prisma.entity.findFirst({
      where: {
        projectId: dto.projectId,
        OR: [
          { name: { equals: dto.name, mode: 'insensitive' } },
          { code: { equals: dto.code, mode: 'insensitive' } },
        ],
      },
    });
    if (dup) {
      throw new BadRequestException(
        `An entity with the same name or code already exists in this project`,
      );
    }
    const entity = await this.prisma.entity.create({
      data: {
        projectId: dto.projectId,
        name: dto.name,
        code: dto.code,
        country: dto.country,
        timezone: dto.timezone,
        currency: dto.currency,
        language: dto.language,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        status: dto.status ?? 'ACTIVE',
        ownerId: dto.ownerId,
        description: dto.description,
        visibleTo: dto.visibleTo ?? [],
        notes: dto.notes,
      },
      include: ENTITY_INCLUDE,
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'Entity',
      entityId: entity.id, entityName: entity.name, newValue: { code: entity.code },
    });
    return entity;
  }

  async update(user: AuthUser, id: string, dto: any) {
    const before = await this.get(id);
    if (dto.name || dto.code) {
      const dup = await this.prisma.entity.findFirst({
        where: {
          projectId: before.projectId,
          NOT: { id },
          OR: [
            ...(dto.name ? [{ name: { equals: dto.name, mode: 'insensitive' as const } }] : []),
            ...(dto.code ? [{ code: { equals: dto.code, mode: 'insensitive' as const } }] : []),
          ],
        },
      });
      if (dup) throw new BadRequestException('An entity with the same name or code already exists in this project');
    }
    const data: Prisma.EntityUpdateInput = {};
    for (const key of [
      'name', 'code', 'country', 'timezone', 'currency', 'language',
      'status', 'description', 'visibleTo', 'notes',
    ]) {
      if (dto[key] !== undefined) (data as any)[key] = dto[key];
    }
    if (dto.startDate !== undefined) data.startDate = dto.startDate ? new Date(dto.startDate) : null;
    if (dto.endDate !== undefined) data.endDate = dto.endDate ? new Date(dto.endDate) : null;
    if (dto.ownerId !== undefined) {
      data.owner = dto.ownerId ? { connect: { id: dto.ownerId } } : { disconnect: true };
    }
    const entity = await this.prisma.entity.update({ where: { id }, data, include: ENTITY_INCLUDE });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'Entity', entityId: id, entityName: entity.name,
      oldValue: { status: before.status }, newValue: { status: entity.status },
    });
    return entity;
  }

  async remove(user: AuthUser, id: string) {
    const entity = await this.prisma.entity.findUnique({ where: { id } });
    if (!entity) throw new NotFoundException('Entity not found');
    await this.prisma.entity.delete({ where: { id } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entityType: 'Entity', entityId: id, entityName: entity.name,
    });
    return { ok: true };
  }
}
