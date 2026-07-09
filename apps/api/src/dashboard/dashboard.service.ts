import { Injectable } from '@nestjs/common';
import { UserRole } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(user: { id: string; role: string; name: string }) {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const tomorrow = new Date(endOfDay);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const projectWhere =
      user.role === UserRole.EMPLOYEE || user.role === UserRole.TEAM_LEAD
        ? {
            OR: [
              { managerId: user.id },
              { members: { some: { userId: user.id } } },
            ],
          }
        : {};

    const taskWhere =
      user.role === UserRole.EMPLOYEE
        ? {
            OR: [
              { assigneeId: user.id },
              { isTeamTask: true, team: { members: { some: { userId: user.id } } } },
            ],
          }
        : {};

    const [
      totalProjects,
      activeProjects,
      delayedProjects,
      completedProjects,
      totalTasks,
      pendingTasks,
      overdueTasks,
      todaysTasks,
      highPriorityTasks,
      projects,
      tasksByStatus,
      tasksByPriority,
      recentActivities,
      upcomingDeadlines,
      notifications,
      prefs,
      users,
    ] = await Promise.all([
      this.prisma.project.count({ where: projectWhere }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'ACTIVE' } }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'DELAYED' } }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'COMPLETED' } }),
      this.prisma.task.count({ where: { ...taskWhere, archived: false } }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          archived: false,
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
      }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          archived: false,
          dueDate: { lt: startOfDay },
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
      }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          archived: false,
          dueDate: { gte: startOfDay, lte: endOfDay },
        },
      }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          archived: false,
          priority: { in: ['CRITICAL', 'HIGH'] },
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
      }),
      this.prisma.project.findMany({
        where: projectWhere,
        select: { id: true, name: true, progress: true, country: true, status: true },
        take: 10,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: { ...taskWhere, archived: false },
        _count: true,
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { ...taskWhere, archived: false },
        _count: true,
      }),
      this.prisma.activity.findMany({
        take: 15,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
          project: { select: { id: true, name: true } },
        },
      }),
      this.prisma.task.findMany({
        where: {
          ...taskWhere,
          archived: false,
          dueDate: { gte: now, lte: new Date(now.getTime() + 7 * 86400000) },
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
        include: {
          project: { select: { name: true, color: true } },
          assignee: { select: { name: true } },
        },
      }),
      this.prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      this.prisma.dashboardPreference.findUnique({ where: { userId: user.id } }),
      this.prisma.user.findMany({
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          name: true,
          assignedTasks: {
            where: { status: { in: ['COMPLETED', 'CLOSED'] } },
            select: { id: true },
          },
        },
        take: 8,
      }),
    ]);

    const countryMap: Record<string, number> = {};
    for (const p of await this.prisma.project.findMany({
      where: projectWhere,
      select: { country: true },
    })) {
      const c = p.country || 'Unspecified';
      countryMap[c] = (countryMap[c] || 0) + 1;
    }

    const monthBuckets = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return {
        label: d.toLocaleString('en', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth(),
        completed: 0,
        created: 0,
      };
    });

    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const recentTasks = await this.prisma.task.findMany({
      where: { createdAt: { gte: sixMonthsAgo }, ...taskWhere },
      select: { createdAt: true, completedAt: true, status: true },
    });
    for (const t of recentTasks) {
      const createdBucket = monthBuckets.find(
        (b) => b.month === t.createdAt.getMonth() && b.year === t.createdAt.getFullYear(),
      );
      if (createdBucket) createdBucket.created += 1;
      if (t.completedAt) {
        const doneBucket = monthBuckets.find(
          (b) =>
            b.month === t.completedAt!.getMonth() && b.year === t.completedAt!.getFullYear(),
        );
        if (doneBucket) doneBucket.completed += 1;
      }
    }

    const myCompleted = await this.prisma.task.count({
      where: {
        assigneeId: user.id,
        status: { in: ['COMPLETED', 'CLOSED'] },
      },
    });
    const myTotal = await this.prisma.task.count({
      where: { assigneeId: user.id, archived: false },
    });

    return {
      greeting: {
        name: user.name,
        message: this.greetingMessage(now),
        date: now.toISOString(),
      },
      widgets: prefs?.widgets || [],
      theme: prefs?.theme || 'light',
      cards: {
        totalProjects,
        activeProjects,
        delayedProjects,
        completedProjects,
        totalTasks,
        pendingTasks,
        overdueTasks,
        todaysTasks,
        highPriorityTasks,
        teamPerformance: Math.round(
          users.reduce((acc, u) => acc + u.assignedTasks.length, 0) / Math.max(users.length, 1),
        ),
        personalPerformance: myTotal ? Math.round((myCompleted / myTotal) * 100) : 0,
      },
      charts: {
        projectProgress: projects.map((p) => ({
          name: p.name,
          progress: p.progress,
          status: p.status,
        })),
        employeeProductivity: users.map((u) => ({
          name: u.name,
          completed: u.assignedTasks.length,
        })),
        taskCompletion: tasksByStatus.map((s) => ({
          status: s.status,
          count: s._count,
        })),
        priorityDistribution: tasksByPriority.map((p) => ({
          priority: p.priority,
          count: p._count,
        })),
        monthlyPerformance: monthBuckets.map((b) => ({
          month: b.label,
          created: b.created,
          completed: b.completed,
        })),
        countryWiseProjects: Object.entries(countryMap).map(([country, count]) => ({
          country,
          count,
        })),
      },
      recentActivities,
      notifications,
      upcomingDeadlines,
    };
  }

  async updateWidgets(userId: string, widgets: string[], theme?: string) {
    return this.prisma.dashboardPreference.upsert({
      where: { userId },
      update: {
        widgets,
        ...(theme ? { theme } : {}),
      },
      create: {
        userId,
        widgets,
        theme: theme || 'light',
      },
    });
  }

  private greetingMessage(date: Date) {
    const hour = date.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }
}
