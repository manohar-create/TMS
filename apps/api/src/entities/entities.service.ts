import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEntityDto, UpdateEntityDto } from './dto/entity.dto';

@Injectable()
export class EntitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async listForProject(projectId: string) {
    return this.prisma.projectEntity.findMany({
      where: { projectId },
      include: { owner: { select: { id: true, name: true } }, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findById(id: string) {
    const entity = await this.prisma.projectEntity.findUnique({
      where: { id },
      include: { owner: { select: { id: true, name: true } }, tasks: true, attachments: true },
    });
    if (!entity) throw new NotFoundException('Entity not found.');
    return entity;
  }

  async create(projectId: string, dto: CreateEntityDto) {
    const duplicate = await this.prisma.projectEntity.findFirst({
      where: { projectId, OR: [{ name: dto.name }, { code: dto.code }] },
    });
    if (duplicate) {
      const field = duplicate.name === dto.name ? 'name' : 'code';
      throw new ConflictException(`An entity with the same ${field} already exists in this project.`);
    }

    return this.prisma.projectEntity.create({
      data: {
        projectId,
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
  }

  async update(id: string, dto: UpdateEntityDto) {
    const existing = await this.findById(id);

    if (dto.name || dto.code) {
      const duplicate = await this.prisma.projectEntity.findFirst({
        where: {
          projectId: existing.projectId,
          id: { not: id },
          OR: [dto.name ? { name: dto.name } : undefined, dto.code ? { code: dto.code } : undefined].filter(
            Boolean,
          ) as any,
        },
      });
      if (duplicate) {
        const field = duplicate.name === dto.name ? 'name' : 'code';
        throw new ConflictException(`An entity with the same ${field} already exists in this project.`);
      }
    }

    return this.prisma.projectEntity.update({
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
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.projectEntity.delete({ where: { id } });
  }
}
