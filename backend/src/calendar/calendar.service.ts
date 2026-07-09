import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CalendarService {
  constructor(private prisma: PrismaService) {}

  async getEvents(filters: {
    start: string;
    end: string;
    userId?: string;
    projectId?: string;
  }) {
    const start = new Date(filters.start);
    const end = new Date(filters.end);

    const taskWhere: any = {
      isArchived: false,
      OR: [
        { startDate: { gte: start, lte: end } },
        { dueDate: { gte: start, lte: end } },
        { AND: [{ startDate: { lte: start } }, { dueDate: { gte: end } }] },
      ],
    };

    if (filters.userId) taskWhere.assigneeId = filters.userId;
    if (filters.projectId) taskWhere.projectId = filters.projectId;

    const [tasks, milestones, holidays] = await Promise.all([
      this.prisma.task.findMany({
        where: taskWhere,
        select: {
          id: true, title: true, startDate: true, dueDate: true,
          status: true, priority: true,
          project: { select: { id: true, name: true, color: true } },
          assignee: { select: { id: true, name: true } },
        },
      }),
      this.prisma.milestone.findMany({
        where: {
          dueDate: { gte: start, lte: end },
          ...(filters.projectId ? { projectId: filters.projectId } : {}),
        },
        include: { project: { select: { id: true, name: true, color: true } } },
      }),
      this.prisma.holiday.findMany({
        where: { date: { gte: start, lte: end } },
      }),
    ]);

    const events = [
      ...tasks.map((t) => ({
        id: t.id,
        type: 'task' as const,
        title: t.title,
        start: t.startDate || t.dueDate,
        end: t.dueDate,
        status: t.status,
        priority: t.priority,
        color: t.project?.color,
        project: t.project?.name,
        assignee: t.assignee?.name,
      })),
      ...milestones.map((m) => ({
        id: m.id,
        type: 'milestone' as const,
        title: m.name,
        start: m.dueDate,
        end: m.dueDate,
        color: m.project?.color,
        project: m.project?.name,
      })),
      ...holidays.map((h) => ({
        id: h.id,
        type: 'holiday' as const,
        title: h.name,
        start: h.date,
        end: h.date,
        color: '#EF4444',
      })),
    ];

    return events;
  }
}
