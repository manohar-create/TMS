import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async globalSearch(user: AuthenticatedUser, query: string) {
    if (!query || query.trim().length === 0) {
      return { projects: [], tasks: [], employees: [], entities: [] };
    }
    const q = query.trim();
    const orgId = user.organizationId;

    const [projects, tasks, employees, entities] = await Promise.all([
      this.prisma.project.findMany({
        where: { organizationId: orgId, deletedAt: null, OR: [{ name: { contains: q, mode: 'insensitive' } }, { code: { contains: q, mode: 'insensitive' } }] },
        take: 8,
        select: { id: true, name: true, code: true, status: true, color: true },
      }),
      this.prisma.task.findMany({
        where: {
          organizationId: orgId,
          deletedAt: null,
          OR: [{ title: { contains: q, mode: 'insensitive' } }, { taskNumber: { contains: q, mode: 'insensitive' } }],
        },
        take: 8,
        select: { id: true, title: true, taskNumber: true, status: true, priority: true },
      }),
      this.prisma.user.findMany({
        where: { organizationId: orgId, OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }] },
        take: 8,
        select: { id: true, name: true, email: true, role: true, profilePictureUrl: true },
      }),
      this.prisma.projectEntity.findMany({
        where: { project: { organizationId: orgId }, OR: [{ name: { contains: q, mode: 'insensitive' } }, { country: { contains: q, mode: 'insensitive' } }] },
        take: 8,
        select: { id: true, name: true, country: true, projectId: true },
      }),
    ]);

    return { projects, tasks, employees, entities };
  }
}
