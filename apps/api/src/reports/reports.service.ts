import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async projectReport() {
    const projects = await this.prisma.project.findMany({
      include: {
        manager: { select: { name: true } },
        _count: { select: { tasks: true, entities: true, members: true } },
        tasks: { select: { status: true, priority: true, dueDate: true } },
      },
      orderBy: { name: 'asc' },
    });

    return projects.map((p) => {
      const completed = p.tasks.filter((t) =>
        ['COMPLETED', 'CLOSED'].includes(t.status),
      ).length;
      const overdue = p.tasks.filter(
        (t) =>
          t.dueDate &&
          t.dueDate < new Date() &&
          !['COMPLETED', 'CLOSED', 'CANCELLED'].includes(t.status),
      ).length;
      return {
        id: p.id,
        name: p.name,
        code: p.code,
        status: p.status,
        progress: p.progress,
        country: p.country,
        manager: p.manager?.name,
        totalTasks: p._count.tasks,
        completedTasks: completed,
        overdueTasks: overdue,
        entities: p._count.entities,
        members: p._count.members,
        startDate: p.startDate,
        endDate: p.endDate,
      };
    });
  }

  async employeePerformance() {
    const users = await this.prisma.user.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        department: true,
        role: true,
        assignedTasks: {
          select: { status: true, actualHours: true, estimatedHours: true, priority: true },
        },
      },
    });

    return users.map((u) => {
      const total = u.assignedTasks.length;
      const completed = u.assignedTasks.filter((t) =>
        ['COMPLETED', 'CLOSED'].includes(t.status),
      ).length;
      const hours = u.assignedTasks.reduce((a, t) => a + (t.actualHours || 0), 0);
      return {
        id: u.id,
        name: u.name,
        department: u.department,
        role: u.role,
        totalTasks: total,
        completedTasks: completed,
        completionRate: total ? Math.round((completed / total) * 100) : 0,
        actualHours: hours,
      };
    });
  }

  async delayedTasks() {
    return this.prisma.task.findMany({
      where: {
        dueDate: { lt: new Date() },
        status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
        archived: false,
      },
      include: {
        project: { select: { name: true } },
        assignee: { select: { name: true } },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async countryWise() {
    const projects = await this.prisma.project.groupBy({
      by: ['country'],
      _count: true,
      _avg: { progress: true },
    });
    return projects.map((p) => ({
      country: p.country || 'Unspecified',
      projects: p._count,
      avgProgress: Math.round(p._avg.progress || 0),
    }));
  }

  async departmentReport() {
    const users = await this.prisma.user.groupBy({
      by: ['department'],
      _count: true,
      where: { status: 'ACTIVE' },
    });
    return users.map((u) => ({
      department: u.department || 'Unassigned',
      employees: u._count,
    }));
  }

  async resourceUtilization() {
    const entries = await this.prisma.timeEntry.groupBy({
      by: ['userId'],
      _sum: { hours: true },
    });
    const users = await this.prisma.user.findMany({
      where: { id: { in: entries.map((e) => e.userId) } },
      select: { id: true, name: true, department: true },
    });
    return entries.map((e) => ({
      user: users.find((u) => u.id === e.userId),
      hours: e._sum.hours || 0,
    }));
  }
}
