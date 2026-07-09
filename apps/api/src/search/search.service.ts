import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(q: string) {
    if (!q?.trim()) {
      return { projects: [], tasks: [], employees: [], entities: [], countries: [] };
    }
    const term = q.trim();

    const [projects, tasks, employees, entities] = await Promise.all([
      this.prisma.project.findMany({
        where: {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { code: { contains: term, mode: 'insensitive' } },
            { client: { contains: term, mode: 'insensitive' } },
            { country: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 10,
        select: { id: true, name: true, code: true, country: true, status: true },
      }),
      this.prisma.task.findMany({
        where: {
          OR: [
            { title: { contains: term, mode: 'insensitive' } },
            { taskNumber: { contains: term, mode: 'insensitive' } },
            { description: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 10,
        select: {
          id: true,
          title: true,
          taskNumber: true,
          status: true,
          priority: true,
        },
      }),
      this.prisma.user.findMany({
        where: {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
            { employeeId: { contains: term, mode: 'insensitive' } },
            { department: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 10,
        select: { id: true, name: true, email: true, role: true, department: true },
      }),
      this.prisma.entity.findMany({
        where: {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { code: { contains: term, mode: 'insensitive' } },
            { country: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 10,
        select: { id: true, name: true, code: true, country: true, projectId: true },
      }),
    ]);

    const countries = [
      ...new Set(
        [...projects, ...entities]
          .map((x) => x.country)
          .filter((c): c is string => !!c)
          .filter((c) => c.toLowerCase().includes(term.toLowerCase())),
      ),
    ];

    return { projects, tasks, employees, entities, countries };
  }
}
