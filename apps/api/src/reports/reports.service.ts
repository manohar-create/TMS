import { Injectable } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const DONE: TaskStatus[] = ['COMPLETED', 'CLOSED'];
const OPEN: TaskStatus[] = ['NEW', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'BLOCKED'];

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async projectReport() {
    const projects = await this.prisma.project.findMany({
      include: {
        manager: { select: { id: true, name: true } },
        _count: { select: { tasks: true, entities: true, members: true, milestones: true } },
      },
      orderBy: { name: 'asc' },
    });
    const rows = await Promise.all(
      projects.map(async (p) => {
        const [completed, overdue] = await Promise.all([
          this.prisma.task.count({ where: { projectId: p.id, status: { in: DONE }, archived: false } }),
          this.prisma.task.count({
            where: { projectId: p.id, archived: false, dueDate: { lt: new Date() }, status: { in: OPEN } },
          }),
        ]);
        return {
          id: p.id, name: p.name, code: p.code, status: p.status, priority: p.priority,
          country: p.country, manager: p.manager?.name ?? '—', progress: p.progress,
          startDate: p.startDate, endDate: p.endDate, budget: p.budget, currency: p.currency,
          totalTasks: p._count.tasks, completedTasks: completed, overdueTasks: overdue,
          entities: p._count.entities, members: p._count.members,
        };
      }),
    );
    return rows;
  }

  async employeePerformance() {
    const users = await this.prisma.user.findMany({
      where: { status: 'ACTIVE' },
      select: { id: true, name: true, department: true, designation: true, avatarUrl: true },
    });
    const rows = await Promise.all(
      users.map(async (u) => {
        const [assigned, completed, overdue, hours] = await Promise.all([
          this.prisma.task.count({ where: { assigneeId: u.id, archived: false } }),
          this.prisma.task.count({ where: { assigneeId: u.id, archived: false, status: { in: DONE } } }),
          this.prisma.task.count({
            where: { assigneeId: u.id, archived: false, dueDate: { lt: new Date() }, status: { in: OPEN } },
          }),
          this.prisma.timeLog.aggregate({ where: { userId: u.id }, _sum: { hours: true } }),
        ]);
        return {
          ...u, assigned, completed, overdue,
          hoursLogged: Math.round((hours._sum.hours ?? 0) * 10) / 10,
          completionRate: assigned === 0 ? 0 : Math.round((completed / assigned) * 100),
        };
      }),
    );
    return rows.sort((a, b) => b.completed - a.completed);
  }

  async delayedTasks() {
    return this.prisma.task.findMany({
      where: { archived: false, dueDate: { lt: new Date() }, status: { in: OPEN } },
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        assignee: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { dueDate: 'asc' },
      take: 200,
    });
  }

  async taskCompletion() {
    const groups = await this.prisma.task.groupBy({
      by: ['status'],
      where: { archived: false },
      _count: { _all: true },
    });
    const total = groups.reduce((acc, g) => acc + g._count._all, 0);
    return groups.map((g) => ({
      status: g.status,
      count: g._count._all,
      pct: total === 0 ? 0 : Math.round((g._count._all / total) * 100),
    }));
  }

  async countryReport() {
    const projects = await this.prisma.project.groupBy({ by: ['country'], _count: { _all: true } });
    const rows = await Promise.all(
      projects.map(async (g) => {
        const tasks = await this.prisma.task.count({
          where: { archived: false, project: { country: g.country } },
        });
        const completed = await this.prisma.task.count({
          where: { archived: false, status: { in: DONE }, project: { country: g.country } },
        });
        return {
          country: g.country ?? 'Unspecified',
          projects: g._count._all,
          tasks,
          completed,
        };
      }),
    );
    return rows.sort((a, b) => b.projects - a.projects);
  }

  async departmentReport() {
    const users = await this.prisma.user.groupBy({
      by: ['department'],
      where: { status: 'ACTIVE' },
      _count: { _all: true },
    });
    const rows = await Promise.all(
      users.map(async (g) => {
        const [assigned, completed] = await Promise.all([
          this.prisma.task.count({
            where: { archived: false, assignee: { department: g.department } },
          }),
          this.prisma.task.count({
            where: { archived: false, status: { in: DONE }, assignee: { department: g.department } },
          }),
        ]);
        return {
          department: g.department ?? 'Unassigned',
          employees: g._count._all,
          assigned,
          completed,
          completionRate: assigned === 0 ? 0 : Math.round((completed / assigned) * 100),
        };
      }),
    );
    return rows;
  }

  /** Resource utilization: hours logged vs estimated per user (last 30 days). */
  async resourceUtilization() {
    const since = new Date(Date.now() - 30 * 86400000);
    const logs = await this.prisma.timeLog.groupBy({
      by: ['userId'],
      where: { startedAt: { gte: since } },
      _sum: { hours: true },
    });
    const users = await this.prisma.user.findMany({
      where: { id: { in: logs.map((l) => l.userId) } },
      select: { id: true, name: true, department: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    const capacity = 22 * 8; // ~22 working days × 8h
    return logs
      .map((l) => ({
        user: byId.get(l.userId)?.name ?? 'Unknown',
        department: byId.get(l.userId)?.department ?? '—',
        hoursLogged: Math.round((l._sum.hours ?? 0) * 10) / 10,
        utilizationPct: Math.min(100, Math.round(((l._sum.hours ?? 0) / capacity) * 100)),
      }))
      .sort((a, b) => b.hoursLogged - a.hoursLogged);
  }

  /** Project timeline (Gantt data): tasks with start/due dates per project. */
  async projectTimeline(projectId: string) {
    const [project, tasks, milestones] = await Promise.all([
      this.prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true, name: true, startDate: true, endDate: true, color: true },
      }),
      this.prisma.task.findMany({
        where: { projectId, archived: false, parentId: null },
        select: {
          id: true, taskNumber: true, title: true, startDate: true, dueDate: true,
          status: true, priority: true, completionPct: true,
          assignee: { select: { id: true, name: true } },
        },
        orderBy: [{ startDate: { sort: 'asc', nulls: 'last' } }],
      }),
      this.prisma.milestone.findMany({ where: { projectId }, orderBy: { dueDate: 'asc' } }),
    ]);
    return { project, tasks, milestones };
  }
}
