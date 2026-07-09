import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  NotificationType,
  Prisma,
  TaskStatus,
  UserRole,
} from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import {
  CreateChecklistItemDto,
  CreateCommentDto,
  CreateTaskDto,
  LogTimeDto,
  UpdateChecklistItemDto,
  UpdateTaskDto,
} from './dto/task.dto';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

export type TaskListView =
  | 'all'
  | 'my'
  | 'today'
  | 'overdue'
  | 'completed'
  | 'waiting'
  | 'blocked'
  | 'archived'
  | 'team';

const TASK_INCLUDE = {
  project: { select: { id: true, name: true, code: true, color: true } },
  entity: { select: { id: true, name: true, code: true } },
  assignee: { select: { id: true, name: true, profilePictureUrl: true } },
  reporter: { select: { id: true, name: true } },
  createdBy: { select: { id: true, name: true } },
  team: { select: { id: true, name: true, color: true } },
  milestone: { select: { id: true, name: true } },
  checklistItems: { orderBy: { order: 'asc' } },
  _count: { select: { comments: true, attachments: true, subtasks: true } },
} satisfies Prisma.TaskInclude;

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projectsService: ProjectsService,
    private readonly notifications: NotificationsService,
    private readonly gateway: RealtimeGateway,
  ) {}

  private async myTeamIds(userId: string) {
    const memberships = await this.prisma.teamMember.findMany({ where: { userId }, select: { teamId: true } });
    return memberships.map((m) => m.teamId);
  }

  private canSeeAllTasks(role: UserRole) {
    return role === UserRole.SUPER_ADMIN || role === UserRole.MANAGER;
  }

  private async buildVisibilityWhere(user: AuthenticatedUser): Promise<Prisma.TaskWhereInput> {
    if (this.canSeeAllTasks(user.role)) {
      return { organizationId: user.organizationId };
    }
    const teamIds = await this.myTeamIds(user.id);
    return {
      organizationId: user.organizationId,
      OR: [
        { assigneeId: user.id },
        { reporterId: user.id },
        { createdById: user.id },
        { isTeamTask: true, teamId: { in: teamIds } },
        // Team leads can see every task belonging to a project their team has access to.
        ...(user.role === UserRole.TEAM_LEAD
          ? [{ project: { teamAccess: { some: { teamId: { in: teamIds } } } } }]
          : []),
      ],
    };
  }

  async list(
    user: AuthenticatedUser,
    filters: {
      view?: TaskListView;
      projectId?: string;
      entityId?: string;
      assigneeId?: string;
      teamId?: string;
      status?: TaskStatus;
      priority?: string;
      search?: string;
    },
  ) {
    const visibility = await this.buildVisibilityWhere(user);
    const where: Prisma.TaskWhereInput = { ...visibility };

    where.deletedAt = filters.view === 'archived' ? { not: null } : null;

    if (filters.projectId) where.projectId = filters.projectId;
    if (filters.entityId) where.entityId = filters.entityId;
    if (filters.assigneeId) where.assigneeId = filters.assigneeId;
    if (filters.teamId) where.teamId = filters.teamId;
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority as any;
    if (filters.search) {
      where.OR = [
        ...(where.OR ?? []),
        { title: { contains: filters.search, mode: 'insensitive' } },
        { taskNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    switch (filters.view) {
      case 'my':
        where.assigneeId = user.id;
        break;
      case 'today':
        where.dueDate = { gte: startOfDay, lt: endOfDay };
        break;
      case 'overdue':
        where.dueDate = { lt: startOfDay };
        where.status = { notIn: [TaskStatus.COMPLETED, TaskStatus.CLOSED, TaskStatus.CANCELLED] };
        break;
      case 'completed':
        where.status = { in: [TaskStatus.COMPLETED, TaskStatus.CLOSED] };
        break;
      case 'waiting':
        where.status = TaskStatus.WAITING;
        break;
      case 'blocked':
        where.status = TaskStatus.BLOCKED;
        break;
      case 'team':
        where.isTeamTask = true;
        break;
      default:
        break;
    }

    return this.prisma.task.findMany({
      where,
      include: TASK_INCLUDE,
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findById(user: AuthenticatedUser, id: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, organizationId: user.organizationId },
      include: {
        ...TASK_INCLUDE,
        comments: { include: { author: { select: { id: true, name: true, profilePictureUrl: true } } }, orderBy: { createdAt: 'asc' } },
        attachments: { include: { uploadedBy: { select: { id: true, name: true } } } },
        activities: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        watchers: { include: { user: { select: { id: true, name: true } } } },
        subtasks: { select: { id: true, title: true, status: true, taskNumber: true } },
        parentTask: { select: { id: true, title: true, taskNumber: true } },
        dependsOn: { include: { dependsOnTask: { select: { id: true, title: true, status: true, taskNumber: true } } } },
        dependedBy: { include: { task: { select: { id: true, title: true, status: true, taskNumber: true } } } },
        linkedEmails: true,
        linkedMessages: true,
        timeLogs: { include: { user: { select: { id: true, name: true } } }, orderBy: { loggedDate: 'desc' } },
        approvedBy: { select: { id: true, name: true } },
        project: true,
      },
    });
    if (!task) throw new NotFoundException('Task not found.');

    if (!this.canSeeAllTasks(user.role)) {
      const teamIds = await this.myTeamIds(user.id);
      const visible =
        task.assigneeId === user.id ||
        task.reporterId === user.id ||
        task.createdById === user.id ||
        (task.isTeamTask && task.teamId && teamIds.includes(task.teamId));
      if (!visible) {
        throw new ForbiddenException('You do not have access to this task.');
      }
    }

    return task;
  }

  private async nextTaskNumber(organizationId: string) {
    const last = await this.prisma.task.findFirst({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      select: { taskNumber: true },
    });
    const nextNum = last ? parseInt(last.taskNumber.replace('TSK-', ''), 10) + 1 : 1;
    return `TSK-${String(nextNum).padStart(5, '0')}`;
  }

  private async logActivity(taskId: string, userId: string | undefined, action: string, field?: string, oldValue?: string, newValue?: string) {
    return this.prisma.taskActivity.create({
      data: { taskId, userId, action, field, oldValue, newValue },
    });
  }

  async create(user: AuthenticatedUser, dto: CreateTaskDto) {
    const taskNumber = await this.nextTaskNumber(user.organizationId);

    const task = await this.prisma.task.create({
      data: {
        organizationId: user.organizationId,
        taskNumber,
        title: dto.title,
        description: dto.description,
        projectId: dto.projectId,
        entityId: dto.entityId,
        moduleName: dto.moduleName,
        sprintName: dto.sprintName,
        taskType: dto.taskType,
        milestoneId: dto.milestoneId,
        parentTaskId: dto.parentTaskId,
        assigneeId: dto.assigneeId,
        reporterId: dto.reporterId ?? user.id,
        createdById: user.id,
        teamId: dto.teamId,
        isTeamTask: dto.isTeamTask ?? false,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        estimatedHours: dto.estimatedHours,
        priority: dto.priority,
        status: dto.status ?? (dto.assigneeId ? 'ASSIGNED' : 'NEW'),
        source: dto.source ?? 'MANUAL',
        tags: dto.tags ?? [],
        reminderAt: dto.reminderAt ? new Date(dto.reminderAt) : undefined,
        isRecurring: dto.isRecurring ?? false,
        recurrenceRule: dto.recurrenceRule,
        approvalRequired: dto.approvalRequired ?? false,
        checklistItems: dto.checklistItems
          ? { create: dto.checklistItems.map((title, order) => ({ title, order })) }
          : undefined,
        watchers: dto.watcherIds ? { create: dto.watcherIds.map((userId) => ({ userId })) } : undefined,
        dependsOn: dto.dependsOnIds
          ? { create: dto.dependsOnIds.map((dependsOnId) => ({ dependsOnId })) }
          : undefined,
      },
      include: TASK_INCLUDE,
    });

    await this.logActivity(task.id, user.id, 'created');

    if (dto.assigneeId && dto.assigneeId !== user.id) {
      await this.notifications.create({
        organizationId: user.organizationId,
        userId: dto.assigneeId,
        type: NotificationType.TASK_ASSIGNED,
        title: `New task assigned: ${task.title}`,
        body: `${user.name} assigned you "${task.title}" (${task.taskNumber}).`,
        link: `/tasks/${task.id}`,
      });
    }

    if (dto.isTeamTask && dto.teamId) {
      const members = await this.prisma.teamMember.findMany({ where: { teamId: dto.teamId } });
      await this.notifications.createMany(
        members
          .filter((m) => m.userId !== user.id)
          .map((m) => ({
            organizationId: user.organizationId,
            userId: m.userId,
            type: NotificationType.TEAM_TASK_CREATED,
            title: `New team task: ${task.title}`,
            body: `${user.name} created a team task visible to everyone in the team.`,
            link: `/tasks/${task.id}`,
          })),
      );
    }

    if (task.projectId) {
      await this.projectsService.recalculateProgress(task.projectId);
    }

    this.gateway.emitToOrganization(user.organizationId, 'task:created', { id: task.id });
    return task;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateTaskDto) {
    const existing = await this.findById(user, id);

    const data: Prisma.TaskUncheckedUpdateInput = {
      title: dto.title,
      description: dto.description,
      projectId: dto.projectId,
      entityId: dto.entityId,
      moduleName: dto.moduleName,
      sprintName: dto.sprintName,
      taskType: dto.taskType,
      milestoneId: dto.milestoneId,
      parentTaskId: dto.parentTaskId,
      teamId: dto.teamId,
      isTeamTask: dto.isTeamTask,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      estimatedHours: dto.estimatedHours,
      actualHours: dto.actualHours,
      priority: dto.priority,
      source: dto.source,
      tags: dto.tags,
      reminderAt: dto.reminderAt ? new Date(dto.reminderAt) : undefined,
      isRecurring: dto.isRecurring,
      recurrenceRule: dto.recurrenceRule,
      approvalRequired: dto.approvalRequired,
      completionPercent: dto.completionPercent,
    };

    if (dto.assigneeId !== undefined && dto.assigneeId !== existing.assigneeId) {
      data.assigneeId = dto.assigneeId ?? null;
    }

    if (dto.status && dto.status !== existing.status) {
      data.status = dto.status;
      if (dto.status === TaskStatus.COMPLETED || dto.status === TaskStatus.CLOSED) {
        data.closedAt = new Date();
        data.completionPercent = dto.completionPercent ?? 100;
      }
      await this.logActivity(id, user.id, 'status_changed', 'status', existing.status, dto.status);
    }

    const task = await this.prisma.task.update({ where: { id }, data, include: TASK_INCLUDE });

    if (dto.assigneeId && dto.assigneeId !== existing.assigneeId && dto.assigneeId !== user.id) {
      await this.logActivity(id, user.id, 'assignee_changed', 'assignee', existing.assignee?.name, task.assignee?.name);
      await this.notifications.create({
        organizationId: user.organizationId,
        userId: dto.assigneeId,
        type: NotificationType.TASK_ASSIGNED,
        title: `Task assigned to you: ${task.title}`,
        body: `${user.name} assigned you "${task.title}" (${task.taskNumber}).`,
        link: `/tasks/${task.id}`,
      });
    }

    if (dto.status === TaskStatus.COMPLETED && existing.reporterId && existing.reporterId !== user.id) {
      await this.notifications.create({
        organizationId: user.organizationId,
        userId: existing.reporterId,
        type: NotificationType.TASK_COMPLETED,
        title: `Task completed: ${task.title}`,
        body: `${user.name} marked "${task.title}" as complete.`,
        link: `/tasks/${task.id}`,
      });
    }

    if (task.projectId) {
      await this.projectsService.recalculateProgress(task.projectId);
    }

    this.gateway.emitToOrganization(user.organizationId, 'task:updated', { id: task.id });
    return task;
  }

  async approve(user: AuthenticatedUser, id: string, approve: boolean) {
    const approverRoles: UserRole[] = [UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD];
    if (!approverRoles.includes(user.role)) {
      throw new ForbiddenException('Only managers or team leads can approve tasks.');
    }
    const existing = await this.findById(user, id);
    const task = await this.prisma.task.update({
      where: { id },
      data: approve
        ? { status: TaskStatus.CLOSED, approvedById: user.id, approvedAt: new Date(), completionPercent: 100 }
        : { status: TaskStatus.REJECTED },
      include: TASK_INCLUDE,
    });
    await this.logActivity(id, user.id, approve ? 'approved' : 'rejected');
    if (existing.assigneeId) {
      await this.notifications.create({
        organizationId: user.organizationId,
        userId: existing.assigneeId,
        type: approve ? NotificationType.TASK_COMPLETED : NotificationType.APPROVAL_REQUIRED,
        title: approve ? `Task approved: ${task.title}` : `Task rejected: ${task.title}`,
        body: `${user.name} ${approve ? 'approved' : 'rejected'} "${task.title}".`,
        link: `/tasks/${task.id}`,
      });
    }
    if (task.projectId) await this.projectsService.recalculateProgress(task.projectId);
    return task;
  }

  async remove(user: AuthenticatedUser, id: string) {
    const existing = await this.findById(user, id);
    if (user.role === UserRole.EMPLOYEE) {
      throw new ForbiddenException('Employees cannot delete tasks.');
    }
    await this.prisma.task.update({ where: { id }, data: { deletedAt: new Date() } });
    if (existing.projectId) await this.projectsService.recalculateProgress(existing.projectId);
    return { success: true };
  }

  // ---------------- Comments ----------------

  async addComment(user: AuthenticatedUser, taskId: string, dto: CreateCommentDto) {
    const task = await this.findById(user, taskId);
    const comment = await this.prisma.taskComment.create({
      data: { taskId, authorId: user.id, body: dto.body, mentions: dto.mentions ?? [] },
      include: { author: { select: { id: true, name: true, profilePictureUrl: true } } },
    });
    await this.logActivity(taskId, user.id, 'comment_added');

    const notifyIds = new Set<string>([...(dto.mentions ?? [])]);
    if (task.assigneeId) notifyIds.add(task.assigneeId);
    if (task.reporterId) notifyIds.add(task.reporterId);
    notifyIds.delete(user.id);

    await this.notifications.createMany(
      Array.from(notifyIds).map((userId) => ({
        organizationId: user.organizationId,
        userId,
        type: dto.mentions?.includes(userId) ? NotificationType.MENTIONED : NotificationType.COMMENT_ADDED,
        title: `New comment on ${task.title}`,
        body: `${user.name}: ${dto.body.slice(0, 120)}`,
        link: `/tasks/${taskId}`,
      })),
    );

    this.gateway.emitToOrganization(user.organizationId, 'task:comment', { taskId, comment });
    return comment;
  }

  // ---------------- Checklist ----------------

  async addChecklistItem(taskId: string, dto: CreateChecklistItemDto) {
    const count = await this.prisma.checklistItem.count({ where: { taskId } });
    return this.prisma.checklistItem.create({ data: { taskId, title: dto.title, order: count } });
  }

  async updateChecklistItem(taskId: string, itemId: string, dto: UpdateChecklistItemDto) {
    const item = await this.prisma.checklistItem.update({ where: { id: itemId }, data: dto });
    const items = await this.prisma.checklistItem.findMany({ where: { taskId } });
    if (items.length > 0) {
      const doneCount = items.filter((i) => i.isDone).length;
      const completionPercent = Math.round((doneCount / items.length) * 100);
      await this.prisma.task.update({ where: { id: taskId }, data: { completionPercent } });
    }
    return item;
  }

  async removeChecklistItem(taskId: string, itemId: string) {
    await this.prisma.checklistItem.delete({ where: { id: itemId } });
    return { success: true };
  }

  // ---------------- Watchers ----------------

  async addWatcher(taskId: string, userId: string) {
    return this.prisma.taskWatcher.upsert({
      where: { taskId_userId: { taskId, userId } },
      update: {},
      create: { taskId, userId },
    });
  }

  async removeWatcher(taskId: string, userId: string) {
    await this.prisma.taskWatcher.deleteMany({ where: { taskId, userId } });
    return { success: true };
  }

  // ---------------- Dependencies ----------------

  async addDependency(taskId: string, dependsOnId: string) {
    return this.prisma.taskDependency.create({ data: { taskId, dependsOnId } });
  }

  async removeDependency(taskId: string, dependsOnId: string) {
    await this.prisma.taskDependency.deleteMany({ where: { taskId, dependsOnId } });
    return { success: true };
  }

  // ---------------- Time tracking ----------------

  async logTime(user: AuthenticatedUser, taskId: string, dto: LogTimeDto) {
    const log = await this.prisma.timeLog.create({
      data: {
        taskId,
        userId: user.id,
        hours: dto.hours,
        description: dto.description,
        loggedDate: dto.loggedDate ? new Date(dto.loggedDate) : undefined,
      },
    });
    const total = await this.prisma.timeLog.aggregate({ where: { taskId }, _sum: { hours: true } });
    await this.prisma.task.update({
      where: { id: taskId },
      data: { actualHours: total._sum.hours ?? 0 },
    });
    return log;
  }
}
