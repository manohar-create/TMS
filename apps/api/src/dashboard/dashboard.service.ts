import { Injectable } from '@nestjs/common';
import { Role, TaskStatus } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

const DONE: TaskStatus[] = ['COMPLETED', 'CLOSED'];
const OPEN_STATUSES: TaskStatus[] = ['NEW', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'BLOCKED'];

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async summary(user: AuthUser) {
    const now = new Date();
    const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now); endOfDay.setHours(23, 59, 59, 999);
    const tomorrowEnd = new Date(endOfDay.getTime() + 86400000);

    const isPrivileged = user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER;
    const projectScope = isPrivileged
      ? {}
      : { OR: [{ managerId: user.id }, { members: { some: { userId: user.id } } }] };
    const taskScope = isPrivileged
      ? { archived: false }
      : {
          archived: false,
          OR: [
            { assigneeId: user.id },
            { reporterId: user.id },
            { createdById: user.id },
            { team: { members: { some: { userId: user.id } } } },
          ],
        };

    const [
      totalProjects, activeProjects, delayedProjects, completedProjects,
      totalTasks, pendingTasks, overdueTasks, todayTasks, highPriorityTasks,
      completedTasks, myOpenTasks, myCompletedTasks, dueTomorrow,
    ] = await Promise.all([
      this.prisma.project.count({ where: projectScope }),
      this.prisma.project.count({ where: { ...projectScope, status: 'ACTIVE' } }),
      this.prisma.project.count({ where: { ...projectScope, status: 'DELAYED' } }),
      this.prisma.project.count({ where: { ...projectScope, status: 'COMPLETED' } }),
      this.prisma.task.count({ where: taskScope }),
      this.prisma.task.count({ where: { ...taskScope, status: { in: OPEN_STATUSES } } }),
      this.prisma.task.count({
        where: { ...taskScope, dueDate: { lt: startOfDay }, status: { in: OPEN_STATUSES } },
      }),
      this.prisma.task.count({
        where: { ...taskScope, dueDate: { gte: startOfDay, lte: endOfDay }, status: { in: OPEN_STATUSES } },
      }),
      this.prisma.task.count({
        where: { ...taskScope, priority: { in: ['CRITICAL', 'HIGH'] }, status: { in: OPEN_STATUSES } },
      }),
      this.prisma.task.count({ where: { ...taskScope, status: { in: DONE } } }),
      this.prisma.task.count({ where: { archived: false, assigneeId: user.id, status: { in: OPEN_STATUSES } } }),
      this.prisma.task.count({ where: { archived: false, assigneeId: user.id, status: { in: DONE } } }),
      this.prisma.task.count({
        where: { ...taskScope, dueDate: { gt: endOfDay, lte: tomorrowEnd }, status: { in: OPEN_STATUSES } },
      }),
    ]);

    const personalTotal = myOpenTasks + myCompletedTasks;
    const teamCompletionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    const personalCompletionRate = personalTotal === 0 ? 0 : Math.round((myCompletedTasks / personalTotal) * 100);

    return {
      cards: {
        totalProjects, activeProjects, delayedProjects, completedProjects,
        totalTasks, pendingTasks, overdueTasks, todayTasks, highPriorityTasks,
        completedTasks, dueTomorrow,
        teamPerformance: teamCompletionRate,
        personalPerformance: personalCompletionRate,
      },
    };
  }

  async charts(user: AuthUser) {
    const isPrivileged = user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER;
    const projectScope = isPrivileged
      ? {}
      : { OR: [{ managerId: user.id }, { members: { some: { userId: user.id } } }] };

    const projects = await this.prisma.project.findMany({
      where: projectScope,
      select: { id: true, name: true, progress: true, status: true, country: true, color: true },
      orderBy: { updatedAt: 'desc' },
      take: 12,
    });

    // priority distribution
    const priorityGroups = await this.prisma.task.groupBy({
      by: ['priority'],
      where: { archived: false },
      _count: { _all: true },
    });

    // task status distribution
    const statusGroups = await this.prisma.task.groupBy({
      by: ['status'],
      where: { archived: false },
      _count: { _all: true },
    });

    // employee productivity: completed tasks per assignee
    const productivityGroups = await this.prisma.task.groupBy({
      by: ['assigneeId'],
      where: { archived: false, status: { in: DONE }, assigneeId: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { assigneeId: 'desc' } },
      take: 10,
    });
    const userIds = productivityGroups.map((g) => g.assigneeId).filter(Boolean) as string[];
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true },
    });
    const nameById = new Map(users.map((u) => [u.id, u.name]));

    // monthly performance: last 6 months created vs completed
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    const recent = await this.prisma.task.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true, completedAt: true },
    });
    const months: { key: string; label: string; created: number; completed: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(sixMonthsAgo);
      d.setMonth(d.getMonth() + i);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString('en', { month: 'short' }),
        created: 0,
        completed: 0,
      });
    }
    const monthIndex = new Map(months.map((m, i) => [m.key, i]));
    for (const t of recent) {
      const ck = `${t.createdAt.getFullYear()}-${t.createdAt.getMonth()}`;
      if (monthIndex.has(ck)) months[monthIndex.get(ck)!].created++;
      if (t.completedAt) {
        const dk = `${t.completedAt.getFullYear()}-${t.completedAt.getMonth()}`;
        if (monthIndex.has(dk)) months[monthIndex.get(dk)!].completed++;
      }
    }

    // country-wise projects
    const countryGroups = await this.prisma.project.groupBy({
      by: ['country'],
      _count: { _all: true },
    });

    return {
      projectProgress: projects.map((p) => ({
        name: p.name, progress: p.progress, status: p.status, color: p.color,
      })),
      priorityDistribution: priorityGroups.map((g) => ({ priority: g.priority, count: g._count._all })),
      taskCompletion: statusGroups.map((g) => ({ status: g.status, count: g._count._all })),
      employeeProductivity: productivityGroups.map((g) => ({
        name: nameById.get(g.assigneeId as string) ?? 'Unknown',
        completed: g._count._all,
      })),
      monthlyPerformance: months.map(({ label, created, completed }) => ({ month: label, created, completed })),
      countryProjects: countryGroups.map((g) => ({ country: g.country ?? 'Unspecified', count: g._count._all })),
    };
  }

  async activity(user: AuthUser) {
    const [activities, deadlines] = await Promise.all([
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      }),
      this.prisma.task.findMany({
        where: {
          archived: false,
          dueDate: { gte: new Date() },
          status: { in: OPEN_STATUSES },
          ...(user.role === Role.EMPLOYEE ? { assigneeId: user.id } : {}),
        },
        orderBy: { dueDate: 'asc' },
        take: 8,
        include: {
          project: { select: { id: true, name: true, color: true } },
          assignee: { select: { id: true, name: true, avatarUrl: true } },
        },
      }),
    ]);
    return { activities, upcomingDeadlines: deadlines };
  }

  /** Calendar feed: tasks + milestones + project deadlines + holidays in a date window. */
  async calendar(user: AuthUser, from: Date, to: Date) {
    const isPrivileged = user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER;
    const taskScope = isPrivileged
      ? {}
      : {
          OR: [
            { assigneeId: user.id },
            { createdById: user.id },
            { team: { members: { some: { userId: user.id } } } },
          ],
        };

    const [tasks, milestones, projects, holidays] = await Promise.all([
      this.prisma.task.findMany({
        where: {
          archived: false,
          ...taskScope,
          OR: [
            { dueDate: { gte: from, lte: to } },
            { startDate: { gte: from, lte: to } },
            { AND: [{ startDate: { lte: from } }, { dueDate: { gte: to } }] },
          ],
        },
        include: {
          project: { select: { id: true, name: true, color: true } },
          assignee: { select: { id: true, name: true } },
        },
        take: 300,
      }),
      this.prisma.milestone.findMany({
        where: { dueDate: { gte: from, lte: to } },
        include: { project: { select: { id: true, name: true, color: true } } },
      }),
      this.prisma.project.findMany({
        where: { endDate: { gte: from, lte: to } },
        select: { id: true, name: true, endDate: true, color: true },
      }),
      this.prisma.holiday.findMany({ where: { date: { gte: from, lte: to } } }),
    ]);
    return { tasks, milestones, projectDeadlines: projects, holidays };
  }
}
