import { Injectable } from '@nestjs/common';
import { TaskPriority } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';

interface TemplateItemInput {
  title: string;
  description?: string;
  offsetDaysFromStart?: number;
  durationDays?: number;
  defaultPriority?: TaskPriority;
}

@Injectable()
export class TemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.taskTemplate.findMany({
      where: { organizationId },
      include: { items: { orderBy: { order: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    organizationId: string,
    data: { name: string; description?: string; isDefault?: boolean; items: TemplateItemInput[] },
  ) {
    if (data.isDefault) {
      await this.prisma.taskTemplate.updateMany({ where: { organizationId, isDefault: true }, data: { isDefault: false } });
    }
    return this.prisma.taskTemplate.create({
      data: {
        organizationId,
        name: data.name,
        description: data.description,
        isDefault: data.isDefault ?? false,
        items: {
          create: data.items.map((item, index) => ({
            title: item.title,
            description: item.description,
            order: index,
            offsetDaysFromStart: item.offsetDaysFromStart ?? 0,
            durationDays: item.durationDays ?? 1,
            defaultPriority: item.defaultPriority ?? TaskPriority.MEDIUM,
          })),
        },
      },
      include: { items: true },
    });
  }

  async setDefault(organizationId: string, id: string) {
    await this.prisma.taskTemplate.updateMany({ where: { organizationId, isDefault: true }, data: { isDefault: false } });
    return this.prisma.taskTemplate.update({ where: { id }, data: { isDefault: true } });
  }

  remove(id: string) {
    return this.prisma.taskTemplate.delete({ where: { id } });
  }
}
