import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CalendarService {
  constructor(private prisma: PrismaService) {}

  async getEvents(userId: string, from?: string, to?: string) {
    const start = from ? new Date(from) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = to
      ? new Date(to)
      : new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0);

    const [tasks, milestones, holidays, projects] = await Promise.all([
      this.prisma.task.findMany({
        where: {
          archived: false,
          AND: [
            {
              OR: [
                { startDate: { lte: end }, dueDate: { gte: start } },
                { dueDate: { gte: start, lte: end } },
                { startDate: { gte: start, lte: end } },
              ],
            },
            {
              OR: [
                { assigneeId: userId },
                { createdById: userId },
                { isTeamTask: true, team: { members: { some: { userId } } } },
                { project: { members: { some: { userId } } } },
                { project: { managerId: userId } },
              ],
            },
          ],
        },
        select: {
          id: true,
          title: true,
          taskNumber: true,
          startDate: true,
          dueDate: true,
          status: true,
          priority: true,
          project: { select: { name: true, color: true } },
        },
      }),
      this.prisma.milestone.findMany({
        where: { dueDate: { gte: start, lte: end } },
        include: { project: { select: { name: true, color: true } } },
      }),
      this.prisma.holiday.findMany({
        where: { date: { gte: start, lte: end } },
      }),
      this.prisma.project.findMany({
        where: {
          OR: [
            { endDate: { gte: start, lte: end } },
            { startDate: { gte: start, lte: end } },
          ],
        },
        select: { id: true, name: true, startDate: true, endDate: true, color: true },
      }),
    ]);

    return {
      tasks: tasks.map((t) => ({
        id: t.id,
        type: 'TASK',
        title: `${t.taskNumber} ${t.title}`,
        start: t.startDate,
        end: t.dueDate,
        status: t.status,
        priority: t.priority,
        color: t.project?.color || '#0F766E',
      })),
      milestones: milestones.map((m) => ({
        id: m.id,
        type: 'MILESTONE',
        title: m.name,
        start: m.dueDate,
        end: m.dueDate,
        color: m.project?.color || '#D97706',
      })),
      holidays: holidays.map((h) => ({
        id: h.id,
        type: 'HOLIDAY',
        title: h.name,
        start: h.date,
        end: h.date,
        color: '#DC2626',
      })),
      deadlines: projects.map((p) => ({
        id: p.id,
        type: 'PROJECT_DEADLINE',
        title: p.name,
        start: p.startDate,
        end: p.endDate,
        color: p.color || '#2563EB',
      })),
    };
  }
}
