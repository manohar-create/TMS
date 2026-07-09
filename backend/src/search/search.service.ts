import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async globalSearch(query: string, userId?: string) {
    if (!query?.trim()) return { projects: [], tasks: [], users: [], entities: [] };

    const searchFilter = { contains: query, mode: 'insensitive' as const };

    const [projects, tasks, users, entities] = await Promise.all([
      this.prisma.project.findMany({
        where: {
          isArchived: false,
          OR: [
            { name: searchFilter },
            { code: searchFilter },
            { customerName: searchFilter },
            { country: searchFilter },
          ],
        },
        select: { id: true, name: true, code: true, status: true, country: true },
        take: 10,
      }),
      this.prisma.task.findMany({
        where: {
          isArchived: false,
          OR: [{ title: searchFilter }, { description: searchFilter }],
        },
        select: {
          id: true, title: true, status: true, priority: true, taskNumber: true,
          project: { select: { id: true, name: true } },
        },
        take: 10,
      }),
      this.prisma.user.findMany({
        where: {
          status: 'ACTIVE',
          OR: [
            { name: searchFilter },
            { email: searchFilter },
            { employeeId: searchFilter },
            { department: searchFilter },
          ],
        },
        select: { id: true, name: true, email: true, department: true, role: true },
        take: 10,
      }),
      this.prisma.entity.findMany({
        where: {
          OR: [{ name: searchFilter }, { code: searchFilter }, { country: searchFilter }],
        },
        select: {
          id: true, name: true, code: true, country: true,
          project: { select: { id: true, name: true } },
        },
        take: 10,
      }),
    ]);

    return { projects, tasks, users, entities };
  }
}
