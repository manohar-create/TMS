import { Injectable } from '@nestjs/common';
import { UserRole } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

@Injectable()
export class CalendarService {
  constructor(private readonly prisma: PrismaService) {}

  async events(user: AuthenticatedUser, from?: string, to?: string) {
    const range = {
      gte: from ? new Date(from) : undefined,
      lte: to ? new Date(to) : undefined,
    };

    const isAdmin = user.role === UserRole.SUPER_ADMIN || user.role === UserRole.MANAGER;
    const taskWhere = isAdmin
      ? { organizationId: user.organizationId, deletedAt: null }
      : {
          organizationId: user.organizationId,
          deletedAt: null,
          OR: [{ assigneeId: user.id }, { reporterId: user.id }, { createdById: user.id }],
        };

    const [tasks, milestones, holidays] = await Promise.all([
      this.prisma.task.findMany({
        where: { ...taskWhere, dueDate: range.gte || range.lte ? range : undefined },
        select: {
          id: true,
          title: true,
          taskNumber: true,
          startDate: true,
          dueDate: true,
          priority: true,
          status: true,
          project: { select: { name: true, color: true } },
        },
      }),
      this.prisma.milestone.findMany({
        where: { project: { organizationId: user.organizationId }, dueDate: range.gte || range.lte ? range : undefined },
        select: { id: true, name: true, dueDate: true, status: true, project: { select: { name: true } } },
      }),
      this.prisma.holiday.findMany({
        where: { organizationId: user.organizationId, date: range.gte || range.lte ? range : undefined },
      }),
    ]);

    return {
      tasks: tasks.map((t) => ({
        id: t.id,
        type: 'task' as const,
        title: t.title,
        taskNumber: t.taskNumber,
        start: t.startDate ?? t.dueDate,
        end: t.dueDate,
        priority: t.priority,
        status: t.status,
        project: t.project?.name,
        color: t.project?.color,
      })),
      milestones: milestones.map((m) => ({
        id: m.id,
        type: 'milestone' as const,
        title: m.name,
        start: m.dueDate,
        end: m.dueDate,
        status: m.status,
        project: m.project?.name,
      })),
      holidays: holidays.map((h) => ({
        id: h.id,
        type: 'holiday' as const,
        title: h.name,
        start: h.date,
        end: h.date,
        country: h.country,
      })),
    };
  }
}
