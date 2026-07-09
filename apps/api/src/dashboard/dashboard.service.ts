import { Injectable } from '@nestjs/common';
import { TaskStatus, UserRole } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  private canSeeAll(role: UserRole) {
    return role === UserRole.SUPER_ADMIN || role === UserRole.MANAGER;
  }

  async summary(user: AuthenticatedUser) {
    const orgId = user.organizationId;
    const isAdmin = this.canSeeAll(user.role);

    const projectWhere = isAdmin
      ? { organizationId: orgId, deletedAt: null }
      : {
          organizationId: orgId,
          deletedAt: null,
          OR: [{ members: { some: { userId: user.id } } }, { createdById: user.id }],
        };

    const taskBaseWhere = isAdmin
      ? { organizationId: orgId, deletedAt: null }
      : {
          organizationId: orgId,
          deletedAt: null,
          OR: [{ assigneeId: user.id }, { reporterId: user.id }, { createdById: user.id }],
        };

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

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
      completedTasks,
    ] = await Promise.all([
      this.prisma.project.count({ where: projectWhere }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'ACTIVE' } }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'DELAYED' } }),
      this.prisma.project.count({ where: { ...projectWhere, status: 'COMPLETED' } }),
      this.prisma.task.count({ where: taskBaseWhere }),
      this.prisma.task.count({
        where: { ...taskBaseWhere, status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CLOSED, TaskStatus.CANCELLED] } },
      }),
      this.prisma.task.count({
        where: {
          ...taskBaseWhere,
          dueDate: { lt: startOfDay },
          status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CLOSED, TaskStatus.CANCELLED] },
        },
      }),
      this.prisma.task.count({ where: { ...taskBaseWhere, dueDate: { gte: startOfDay, lt: endOfDay } } }),
      this.prisma.task.count({
        where: {
          ...taskBaseWhere,
          priority: { in: ['CRITICAL', 'HIGH'] },
          status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CLOSED, TaskStatus.CANCELLED] },
        },
      }),
      this.prisma.task.count({ where: { ...taskBaseWhere, status: { in: [TaskStatus.COMPLETED, TaskStatus.CLOSED] } } }),
    ]);

    return {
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
        completedTasks,
      },
    };
  }

  async charts(user: AuthenticatedUser) {
    const orgId = user.organizationId;
    const isAdmin = this.canSeeAll(user.role);

    const projectWhere = isAdmin
      ? { organizationId: orgId, deletedAt: null }
      : {
          organizationId: orgId,
          deletedAt: null,
          OR: [{ members: { some: { userId: user.id } } }, { createdById: user.id }],
        };

    const [projects, tasksByStatus, tasksByPriority, tasksByCountry] = await Promise.all([
      this.prisma.project.findMany({
        where: projectWhere,
        select: { id: true, name: true, progressPercent: true, country: true, status: true },
      }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: { organizationId: orgId, deletedAt: null },
        _count: { _all: true },
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { organizationId: orgId, deletedAt: null },
        _count: { _all: true },
      }),
      this.prisma.project.groupBy({
        by: ['country'],
        where: projectWhere,
        _count: { _all: true },
      }),
    ]);

    const monthlyCompletion = await this.prisma.$queryRaw<{ month: string; completed: bigint }[]>`
      SELECT to_char("closed_at", 'YYYY-MM') as month, count(*)::bigint as completed
      FROM tasks
      WHERE "organization_id" = ${orgId} AND "closed_at" IS NOT NULL
      GROUP BY 1
      ORDER BY 1
      LIMIT 12
    `.catch(() => [] as { month: string; completed: bigint }[]);

    const employeeProductivity = await this.prisma.user.findMany({
      where: { organizationId: orgId, status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            assignedTasks: { where: { status: { in: [TaskStatus.COMPLETED, TaskStatus.CLOSED] } } },
          },
        },
      },
      take: 10,
    });

    return {
      projectProgress: projects.map((p) => ({ name: p.name, progress: p.progressPercent, status: p.status })),
      taskCompletion: tasksByStatus.map((t) => ({ status: t.status, count: t._count._all })),
      priorityDistribution: tasksByPriority.map((t) => ({ priority: t.priority, count: t._count._all })),
      countryWiseProjects: tasksByCountry.map((t) => ({ country: t.country ?? 'Unspecified', count: t._count._all })),
      monthlyPerformance: monthlyCompletion.map((m) => ({ month: m.month, completed: Number(m.completed) })),
      employeeProductivity: employeeProductivity.map((e) => ({ name: e.name, completedTasks: e._count.assignedTasks })),
    };
  }

  async recentActivity(user: AuthenticatedUser) {
    return this.prisma.taskActivity.findMany({
      where: { task: { organizationId: user.organizationId } },
      include: {
        user: { select: { id: true, name: true, profilePictureUrl: true } },
        task: { select: { id: true, title: true, taskNumber: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async upcomingDeadlines(user: AuthenticatedUser) {
    const isAdmin = this.canSeeAll(user.role);
    const where = isAdmin
      ? { organizationId: user.organizationId, deletedAt: null }
      : {
          organizationId: user.organizationId,
          deletedAt: null,
          OR: [{ assigneeId: user.id }, { reporterId: user.id }, { createdById: user.id }],
        };
    return this.prisma.task.findMany({
      where: { ...where, dueDate: { gte: new Date() }, status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CLOSED] } },
      orderBy: { dueDate: 'asc' },
      take: 10,
      select: { id: true, title: true, dueDate: true, priority: true, taskNumber: true, project: { select: { name: true } } },
    });
  }
}
