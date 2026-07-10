import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MilestonesService {
  constructor(private readonly prisma: PrismaService) {}

  list(projectId: string) {
    return this.prisma.milestone.findMany({
      where: { projectId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { dueDate: 'asc' },
    });
  }

  create(projectId: string, data: { name: string; description?: string; dueDate?: string }) {
    return this.prisma.milestone.create({
      data: {
        projectId,
        name: data.name,
        description: data.description,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    });
  }

  update(id: string, data: { name?: string; description?: string; dueDate?: string; status?: any }) {
    return this.prisma.milestone.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        status: data.status,
      },
    });
  }

  remove(id: string) {
    return this.prisma.milestone.delete({ where: { id } });
  }
}
