import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateTaskDto, UpdateTaskDto, CreateCommentDto,
  CreateChecklistItemDto, TimeEntryDto,
} from './dto/task.dto';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ProjectsService } from '../projects/projects.service';
import { UserRole, TaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
    private projectsService: ProjectsService,
  ) {}

  async findAll(filters: {
    projectId?: string;
    entityId?: string;
    assigneeId?: string;
    status?: TaskStatus;
    priority?: string;
    search?: string;
    isArchived?: boolean;
    view?: string;
    userId?: string;
    role?: UserRole;
    page?: number;
    limit?: number;
  }) {
    const {
      projectId, entityId, assigneeId, status, priority, search,
      isArchived = false, view, userId, role, page = 1, limit = 50,
    } = filters;

    const where: any = { isArchived };
    if (projectId) where.projectId = projectId;
    if (entityId) where.entityId = entityId;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    switch (view) {
      case 'my':
        where.assigneeId = userId;
        break;
      case 'today':
        where.assigneeId = userId;
        where.dueDate = { gte: today, lt: tomorrow };
        break;
      case 'overdue':
        where.assigneeId = userId;
        where.dueDate = { lt: today };
        where.status = { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] };
        break;
      case 'completed':
        where.assigneeId = userId;
        where.status = { in: ['COMPLETED', 'CLOSED'] };
        break;
      case 'team':
        where.isTeamTask = true;
        break;
      default:
        if (assigneeId) where.assigneeId = assigneeId;
    }

    if (role === 'EMPLOYEE' && !view) {
      where.OR = [
        { assigneeId: userId },
        { isTeamTask: true, team: { members: { some: { userId } } } },
        { createdById: userId },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          project: { select: { id: true, name: true, code: true, color: true } },
          entity: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true, profilePicture: true } },
          reporter: { select: { id: true, name: true } },
          _count: { select: { comments: true, subtasks: true, checklist: true } },
        },
        orderBy: [{ priority: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string, userId?: string, role?: UserRole) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        entity: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true, profilePicture: true } },
        reporter: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        parent: { select: { id: true, title: true, taskNumber: true } },
        subtasks: {
          include: { assignee: { select: { id: true, name: true } } },
        },
        comments: {
          include: { user: { select: { id: true, name: true, profilePicture: true } } },
          orderBy: { createdAt: 'asc' },
        },
        checklist: { orderBy: { position: 'asc' } },
        attachments: true,
        timeEntries: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        approvals: {
          include: {
            approver: { select: { id: true, name: true } },
            requester: { select: { id: true, name: true } },
          },
        },
        dependencies: { include: { dependsOnTask: { select: { id: true, title: true, status: true } } } },
        activityLogs: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        team: { select: { id: true, name: true } },
        milestone: { select: { id: true, name: true } },
        sprint: { select: { id: true, name: true } },
      },
    });
    if (!task) throw new NotFoundException('Task not found');

    if (role === 'EMPLOYEE' && userId && !task.isTeamTask) {
      const canView =
        task.assigneeId === userId ||
        task.createdById === userId ||
        task.reporterId === userId;
      if (!canView) throw new ForbiddenException('You do not have access to this task');
    }

    return task;
  }

  async create(dto: CreateTaskDto, creatorId: string) {
    const { dueDate, startDate, ...rest } = dto;
    const task = await this.prisma.task.create({
      data: {
        ...rest,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        createdById: creatorId,
        reporterId: creatorId,
        status: dto.assigneeId ? 'ASSIGNED' : dto.status || 'NEW',
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
      },
    });

    await this.logActivity(task.id, creatorId, 'created', `Task "${task.title}" created`);

    if (task.assigneeId) {
      await this.notifications.notify({
        userId: task.assigneeId,
        type: 'TASK_ASSIGNED',
        title: 'New Task Assigned',
        message: `You have been assigned: ${task.title}`,
        data: { taskId: task.id },
      });
    }

    if (task.projectId) {
      await this.projectsService.recalculateProgress(task.projectId);
    }

    await this.audit.log({
      userId: creatorId,
      action: 'CREATE',
      entityType: 'Task',
      entityId: task.id,
      newValue: task,
    });

    return task;
  }

  async update(id: string, dto: UpdateTaskDto, actorId: string) {
    const existing = await this.prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Task not found');

    const { dueDate, startDate, ...rest } = dto;
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        ...rest,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
      },
      include: {
        assignee: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
      },
    });

    if (dto.assigneeId && dto.assigneeId !== existing.assigneeId) {
      await this.notifications.notify({
        userId: dto.assigneeId,
        type: 'TASK_ASSIGNED',
        title: 'Task Assigned',
        message: `You have been assigned: ${task.title}`,
        data: { taskId: task.id },
      });
    }

    if (dto.status && dto.status !== existing.status) {
      await this.logActivity(id, actorId, 'status_changed', `Status changed to ${dto.status}`);
      if (['COMPLETED', 'CLOSED'].includes(dto.status) && task.projectId) {
        await this.projectsService.recalculateProgress(task.projectId);
      }
    }

    await this.audit.log({
      userId: actorId,
      action: 'UPDATE',
      entityType: 'Task',
      entityId: id,
      oldValue: existing,
      newValue: task,
    });

    return task;
  }

  async updateStatus(id: string, status: TaskStatus, actorId: string) {
    return this.update(id, { status }, actorId);
  }

  async archive(id: string, actorId: string) {
    const task = await this.prisma.task.update({
      where: { id },
      data: { isArchived: true },
    });
    await this.audit.log({
      userId: actorId,
      action: 'DELETE',
      entityType: 'Task',
      entityId: id,
      oldValue: task,
    });
    return { message: 'Task archived' };
  }

  async addComment(taskId: string, dto: CreateCommentDto, userId: string) {
    const comment = await this.prisma.taskComment.create({
      data: { taskId, userId, content: dto.content, mentions: dto.mentions || [] },
      include: { user: { select: { id: true, name: true, profilePicture: true } } },
    });

    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (task?.assigneeId && task.assigneeId !== userId) {
      await this.notifications.notify({
        userId: task.assigneeId,
        type: 'COMMENT_ADDED',
        title: 'New Comment',
        message: `New comment on: ${task.title}`,
        data: { taskId },
      });
    }

    return comment;
  }

  async addChecklistItem(taskId: string, dto: CreateChecklistItemDto) {
    const count = await this.prisma.taskChecklistItem.count({ where: { taskId } });
    return this.prisma.taskChecklistItem.create({
      data: { taskId, title: dto.title, position: count },
    });
  }

  async toggleChecklistItem(itemId: string) {
    const item = await this.prisma.taskChecklistItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException('Checklist item not found');
    return this.prisma.taskChecklistItem.update({
      where: { id: itemId },
      data: { completed: !item.completed },
    });
  }

  async addTimeEntry(taskId: string, dto: TimeEntryDto, userId: string) {
    const entry = await this.prisma.taskTimeEntry.create({
      data: { taskId, userId, hours: dto.hours, description: dto.description },
    });
    const total = await this.prisma.taskTimeEntry.aggregate({
      where: { taskId },
      _sum: { hours: true },
    });
    await this.prisma.task.update({
      where: { id: taskId },
      data: { actualHours: total._sum.hours || 0 },
    });
    return entry;
  }

  private async logActivity(taskId: string, userId: string, action: string, description: string) {
    await this.prisma.activityLog.create({
      data: { taskId, userId, action, description },
    });
  }
}
