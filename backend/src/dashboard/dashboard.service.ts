import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string, role: UserRole) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const projectWhere: any = { isArchived: false };
    const taskWhere: any = { isArchived: false };

    if (role === 'EMPLOYEE' || role === 'TEAM_LEAD') {
      projectWhere.members = { some: { userId } };
      taskWhere.OR = [
        { assigneeId: userId },
        { isTeamTask: true, team: { members: { some: { userId } } } },
      ];
    }

    const [
      totalProjects,
      activeProjects,
      delayedProjects,
      completedProjects,
      totalTasks,
      pendingTasks,
      overdueTasks,
      todayTasks,
      highPriorityTasks,
      recentActivities,
      upcomingDeadlines,
      notifications,
    ] = await Promise.all([
      this.prisma.project.count({ where: projectWhere }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'ACTIVE' } }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'DELAYED' } }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'COMPLETED' } }),
      this.prisma.task.count({ where: taskWhere }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          status: { in: ['NEW', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING'] },
        },
      }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          dueDate: { lt: today },
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
      }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          dueDate: { gte: today, lt: tomorrow },
        },
      }),
      this.prisma.task.count({
        where: {
          ...taskWhere,
          priority: { in: ['CRITICAL', 'HIGH'] },
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
      }),
      this.prisma.activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: { select: { id: true, name: true } },
          task: { select: { id: true, title: true } },
        },
      }),
      this.prisma.task.findMany({
        where: {
          ...taskWhere,
          dueDate: { gte: today },
          status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
        include: {
          project: { select: { id: true, name: true, color: true } },
          assignee: { select: { id: true, name: true } },
        },
      }),
      this.prisma.notification.findMany({
        where: { userId, isRead: false },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    const charts = await this.getCharts(userId, role);

    return {
      greeting: this.getGreeting(),
      dateTime: new Date().toISOString(),
      cards: {
        totalProjects,
        activeProjects,
        delayedProjects,
        completedProjects,
        totalTasks,
        pendingTasks,
        overdueTasks,
        todayTasks,
        highPriorityTasks,
      },
      charts,
      recentActivities,
      upcomingDeadlines,
      notifications,
    };
  }

  private getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  private async getCharts(userId: string, role: UserRole) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [projectProgress, priorityDistribution, countryProjects, monthlyTasks] = await Promise.all([
      this.prisma.project.findMany({
        where: { isArchived: false },
        select: { id: true, name: true, progress: true, status: true },
        take: 10,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { isArchived: false },
        _count: true,
      }),
      this.prisma.project.groupBy({
        by: ['country'],
        where: { isArchived: false, country: { not: null } },
        _count: true,
      }),
      this.prisma.task.findMany({
        where: { createdAt: { gte: sixMonthsAgo }, isArchived: false },
        select: { createdAt: true, status: true },
      }),
    ]);

    const monthlyPerformance = this.aggregateMonthly(monthlyTasks);

    const employeeProductivity = role !== 'EMPLOYEE'
      ? await this.prisma.task.groupBy({
          by: ['assigneeId'],
          where: {
            isArchived: false,
            status: { in: ['COMPLETED', 'CLOSED'] },
            assigneeId: { not: null },
          },
          _count: true,
        })
      : [];

    return {
      projectProgress,
      priorityDistribution,
      countryProjects,
      monthlyPerformance,
      employeeProductivity,
      taskCompletion: {
        completed: monthlyTasks.filter((t) => ['COMPLETED', 'CLOSED'].includes(t.status)).length,
        total: monthlyTasks.length,
      },
    };
  }

  private aggregateMonthly(tasks: { createdAt: Date; status: string }[]) {
    const months: Record<string, { created: number; completed: number }> = {};
    for (const task of tasks) {
      const key = `${task.createdAt.getFullYear()}-${String(task.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (!months[key]) months[key] = { created: 0, completed: 0 };
      months[key].created++;
      if (['COMPLETED', 'CLOSED'].includes(task.status)) months[key].completed++;
    }
    return Object.entries(months).map(([month, data]) => ({ month, ...data }));
  }
}
