import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async projectReport(projectId?: string) {
    const where = projectId ? { id: projectId } : { isArchived: false };
    return this.prisma.project.findMany({
      where,
      include: {
        manager: { select: { id: true, name: true } },
        _count: { select: { tasks: true, members: true, entities: true } },
      },
    });
  }

  async employeePerformance() {
    const users = await this.prisma.user.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true, name: true, email: true, department: true, role: true,
        assignedTasks: {
          where: { isArchived: false },
          select: { status: true, priority: true, actualHours: true, estimatedHours: true },
        },
      },
    });

    return users.map((user) => {
      const tasks = user.assignedTasks;
      const completed = tasks.filter((t) => ['COMPLETED', 'CLOSED'].includes(t.status)).length;
      const overdue = tasks.filter(
        (t) => !['COMPLETED', 'CLOSED', 'CANCELLED'].includes(t.status),
      ).length;
      return {
        ...user,
        assignedTasks: undefined,
        stats: {
          total: tasks.length,
          completed,
          overdue,
          completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
          totalHours: tasks.reduce((sum, t) => sum + (t.actualHours || 0), 0),
        },
      };
    });
  }

  async delayedTasks() {
    const today = new Date();
    return this.prisma.task.findMany({
      where: {
        isArchived: false,
        dueDate: { lt: today },
        status: { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] },
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async countryReport() {
    return this.prisma.project.groupBy({
      by: ['country', 'status'],
      where: { isArchived: false, country: { not: null } },
      _count: true,
    });
  }

  async departmentReport() {
    const users = await this.prisma.user.groupBy({
      by: ['department'],
      where: { status: 'ACTIVE', department: { not: null } },
      _count: true,
    });
    return users;
  }
}
