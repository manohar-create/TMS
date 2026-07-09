import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { DEFAULT_IMPLEMENTATION_TASKS, TaskPriority, UserRole } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { ProjectsService } from '../projects/projects.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  ApprovalDto,
  ChecklistDto,
  CommentDto,
  CreateTaskDto,
  TimeEntryDto,
  UpdateTaskDto,
} from './dto';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    @Inject(forwardRef(() => ProjectsService))
    private projects: ProjectsService,
    private notifications: NotificationsService,
  ) {}

  private async nextTaskNumber() {
    const count = await this.prisma.task.count();
    return `TMS-${String(count + 1).padStart(5, '0')}`;
  }

  private canViewTask(
    task: {
      assigneeId?: string | null;
      createdById?: string | null;
      reporterId?: string | null;
      isTeamTask: boolean;
      teamId?: string | null;
      projectId?: string | null;
    },
    user: { id: string; role: string },
    teamMemberIds: string[] = [],
  ) {
    if ([UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD].includes(user.role as UserRole)) {
      return true;
    }
    if (task.assigneeId === user.id || task.createdById === user.id || task.reporterId === user.id) {
      return true;
    }
    if (task.isTeamTask && task.teamId && teamMemberIds.includes(user.id)) return true;
    return false;
  }

  async findAll(
    user: { id: string; role: string },
    filters: {
      view?: string;
      projectId?: string;
      status?: string;
      assigneeId?: string;
      teamId?: string;
      archived?: string;
    } = {},
  ) {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const where: any = {
      archived: filters.archived === 'true',
    };

    if (filters.projectId) where.projectId = filters.projectId;
    if (filters.status) where.status = filters.status;
    if (filters.teamId) where.teamId = filters.teamId;

    if (filters.view === 'my' || user.role === UserRole.EMPLOYEE) {
      where.OR = [
        { assigneeId: user.id },
        { createdById: user.id },
        { isTeamTask: true, team: { members: { some: { userId: user.id } } } },
      ];
    } else if (filters.assigneeId) {
      where.assigneeId = filters.assigneeId;
    }

    if (filters.view === 'today') {
      where.dueDate = { gte: startOfDay, lte: endOfDay };
      where.assigneeId = user.id;
    } else if (filters.view === 'overdue') {
      where.dueDate = { lt: startOfDay };
      where.status = { notIn: ['COMPLETED', 'CLOSED', 'CANCELLED'] };
    } else if (filters.view === 'completed') {
      where.status = { in: ['COMPLETED', 'CLOSED'] };
    } else if (filters.view === 'waiting') {
      where.status = 'WAITING';
    } else if (filters.view === 'blocked') {
      where.status = 'BLOCKED';
    } else if (filters.view === 'archived') {
      where.archived = true;
    }

    return this.prisma.task.findMany({
      where,
      orderBy: [{ priority: 'asc' }, { dueDate: 'asc' }, { updatedAt: 'desc' }],
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        entity: { select: { id: true, name: true, code: true } },
        assignee: { select: { id: true, name: true, email: true, profilePicture: true } },
        reporter: { select: { id: true, name: true } },
        team: { select: { id: true, name: true, color: true } },
        _count: { select: { comments: true, attachments: true, subtasks: true } },
      },
    });
  }

  async findOne(id: string, user: { id: string; role: string }) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        project: true,
        entity: true,
        assignee: { select: { id: true, name: true, email: true, profilePicture: true } },
        reporter: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
        team: { include: { members: true } },
        parentTask: { select: { id: true, title: true, taskNumber: true } },
        subtasks: {
          include: {
            assignee: { select: { id: true, name: true } },
          },
        },
        comments: {
          include: {
            author: { select: { id: true, name: true, profilePicture: true } },
            reactions: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: true,
        checklistItems: { orderBy: { sortOrder: 'asc' } },
        dependencies: { include: { dependsOn: { select: { id: true, title: true, status: true, taskNumber: true } } } },
        dependents: { include: { task: { select: { id: true, title: true, status: true, taskNumber: true } } } },
        timeEntries: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { date: 'desc' },
        },
        approvals: {
          include: { actor: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        history: { orderBy: { createdAt: 'desc' }, take: 50 },
        activities: { orderBy: { createdAt: 'desc' }, take: 50 },
        reactions: true,
        milestone: true,
        sprint: true,
      },
    });
    if (!task) throw new NotFoundException('Task not found');

    const teamMemberIds = task.team?.members.map((m) => m.userId) || [];
    if (!this.canViewTask(task, user, teamMemberIds)) {
      throw new ForbiddenException('You cannot view this task');
    }
    return task;
  }

  async create(dto: CreateTaskDto, actor: { id: string; role: string }) {
    if (dto.isTeamTask && !dto.teamId) {
      throw new BadRequestException('Team task requires a teamId');
    }

    const taskNumber = await this.nextTaskNumber();
    const status = dto.assigneeId ? dto.status || 'ASSIGNED' : dto.status || 'NEW';

    const task = await this.prisma.task.create({
      data: {
        taskNumber,
        title: dto.title,
        description: dto.description,
        projectId: dto.projectId,
        entityId: dto.entityId,
        module: dto.module,
        sprintId: dto.sprintId,
        taskType: dto.taskType || 'TASK',
        milestoneId: dto.milestoneId,
        parentTaskId: dto.parentTaskId,
        assigneeId: dto.assigneeId,
        reporterId: dto.reporterId || actor.id,
        createdById: actor.id,
        teamId: dto.teamId,
        isTeamTask: !!dto.isTeamTask,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
        estimatedHours: dto.estimatedHours,
        priority: dto.priority || 'MEDIUM',
        status,
        source: dto.source || 'MANUAL',
        tags: dto.tags || [],
        reminderAt: dto.reminderAt ? new Date(dto.reminderAt) : undefined,
        isRecurring: dto.isRecurring || false,
        recurrenceRule: dto.recurrenceRule,
        approvalRequired: dto.approvalRequired || false,
        linkedEmailId: dto.linkedEmailId,
        linkedTeamsMsgId: dto.linkedTeamsMsgId,
      },
    });

    await this.prisma.activity.create({
      data: {
        type: 'TASK_CREATED',
        message: `Task ${task.taskNumber} "${task.title}" created`,
        userId: actor.id,
        projectId: task.projectId || undefined,
        taskId: task.id,
      },
    });

    if (task.assigneeId && task.assigneeId !== actor.id) {
      await this.notifications.create({
        userId: task.assigneeId,
        type: 'TASK_ASSIGNED',
        title: 'New task assigned',
        message: `${task.taskNumber}: ${task.title}`,
        link: `/tasks/${task.id}`,
      });
    }

    if (task.projectId) {
      await this.projects.recalculateProgress(task.projectId);
    }

    await this.audit.log({
      action: 'CREATE',
      entityType: 'Task',
      entityId: task.id,
      userId: actor.id,
      newValue: { title: task.title, taskNumber: task.taskNumber },
    });

    return this.findOne(task.id, actor);
  }

  async update(id: string, dto: UpdateTaskDto, actor: { id: string; role: string }) {
    const existing = await this.findOne(id, actor);

    if (
      actor.role === UserRole.EMPLOYEE &&
      existing.assigneeId !== actor.id &&
      !existing.isTeamTask
    ) {
      throw new ForbiddenException('Employees can only update assigned tasks');
    }

    const data: any = {
      title: dto.title,
      description: dto.description,
      projectId: dto.projectId,
      entityId: dto.entityId,
      module: dto.module,
      sprintId: dto.sprintId,
      taskType: dto.taskType,
      milestoneId: dto.milestoneId,
      parentTaskId: dto.parentTaskId,
      assigneeId: dto.assigneeId,
      reporterId: dto.reporterId,
      teamId: dto.teamId,
      isTeamTask: dto.isTeamTask,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      estimatedHours: dto.estimatedHours,
      actualHours: dto.actualHours,
      priority: dto.priority,
      status: dto.status,
      source: dto.source,
      tags: dto.tags,
      reminderAt: dto.reminderAt ? new Date(dto.reminderAt) : undefined,
      isRecurring: dto.isRecurring,
      recurrenceRule: dto.recurrenceRule,
      approvalRequired: dto.approvalRequired,
      completionPercent: dto.completionPercent,
      archived: dto.archived,
    };

    if (dto.status && ['COMPLETED', 'CLOSED'].includes(dto.status)) {
      data.completedAt = new Date();
      data.completionPercent = 100;
    }

    const task = await this.prisma.task.update({ where: { id }, data });

    const trackedFields = ['status', 'priority', 'assigneeId', 'dueDate', 'completionPercent', 'title'];
    for (const field of trackedFields) {
      if (dto[field as keyof UpdateTaskDto] !== undefined) {
        const oldVal = (existing as any)[field];
        const newVal = (task as any)[field];
        if (String(oldVal) !== String(newVal)) {
          await this.prisma.taskHistory.create({
            data: {
              taskId: id,
              field,
              oldValue: oldVal != null ? String(oldVal) : null,
              newValue: newVal != null ? String(newVal) : null,
              changedBy: actor.id,
            },
          });
        }
      }
    }

    if (dto.assigneeId && dto.assigneeId !== existing.assigneeId) {
      await this.notifications.create({
        userId: dto.assigneeId,
        type: 'TASK_ASSIGNED',
        title: 'Task assigned to you',
        message: `${task.taskNumber}: ${task.title}`,
        link: `/tasks/${task.id}`,
      });
    }

    if (dto.status === 'COMPLETED') {
      await this.prisma.activity.create({
        data: {
          type: 'TASK_COMPLETED',
          message: `Task ${task.taskNumber} completed`,
          userId: actor.id,
          projectId: task.projectId || undefined,
          taskId: task.id,
        },
      });
    }

    if (task.projectId) {
      await this.projects.recalculateProgress(task.projectId);
    }

    await this.audit.log({
      action: 'UPDATE',
      entityType: 'Task',
      entityId: id,
      userId: actor.id,
      oldValue: { status: existing.status, priority: existing.priority },
      newValue: dto,
    });

    return this.findOne(id, actor);
  }

  async remove(id: string, actor: { id: string; role: string }) {
    if (![UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD].includes(actor.role as UserRole)) {
      throw new ForbiddenException('Cannot delete task');
    }
    const task = await this.findOne(id, actor);
    await this.prisma.task.delete({ where: { id } });
    if (task.projectId) await this.projects.recalculateProgress(task.projectId);
    await this.audit.log({
      action: 'DELETE',
      entityType: 'Task',
      entityId: id,
      userId: actor.id,
    });
    return { success: true };
  }

  async addComment(id: string, dto: CommentDto, actor: { id: string; role: string }) {
    await this.findOne(id, actor);
    const comment = await this.prisma.comment.create({
      data: { taskId: id, content: dto.content, authorId: actor.id },
      include: { author: { select: { id: true, name: true, profilePicture: true } } },
    });

    const task = await this.prisma.task.findUnique({ where: { id } });
    if (task?.assigneeId && task.assigneeId !== actor.id) {
      await this.notifications.create({
        userId: task.assigneeId,
        type: 'COMMENT_ADDED',
        title: 'New comment on task',
        message: dto.content.slice(0, 120),
        link: `/tasks/${id}`,
      });
    }

    return comment;
  }

  async addChecklist(id: string, dto: ChecklistDto, actor: { id: string; role: string }) {
    await this.findOne(id, actor);
    const count = await this.prisma.checklistItem.count({ where: { taskId: id } });
    return this.prisma.checklistItem.create({
      data: {
        taskId: id,
        title: dto.title,
        assigneeId: dto.assigneeId,
        sortOrder: count,
      },
    });
  }

  async toggleChecklist(taskId: string, itemId: string, actor: { id: string; role: string }) {
    await this.findOne(taskId, actor);
    const item = await this.prisma.checklistItem.findUnique({ where: { id: itemId } });
    if (!item || item.taskId !== taskId) throw new NotFoundException('Checklist item not found');
    return this.prisma.checklistItem.update({
      where: { id: itemId },
      data: {
        completed: !item.completed,
        completedAt: !item.completed ? new Date() : null,
      },
    });
  }

  async addTimeEntry(id: string, dto: TimeEntryDto, actor: { id: string; role: string }) {
    await this.findOne(id, actor);
    const entry = await this.prisma.timeEntry.create({
      data: {
        taskId: id,
        userId: actor.id,
        hours: dto.hours,
        description: dto.description,
        date: dto.date ? new Date(dto.date) : new Date(),
      },
    });
    const agg = await this.prisma.timeEntry.aggregate({
      where: { taskId: id },
      _sum: { hours: true },
    });
    await this.prisma.task.update({
      where: { id },
      data: { actualHours: agg._sum.hours || 0 },
    });
    return entry;
  }

  async approve(id: string, dto: ApprovalDto, actor: { id: string; role: string }) {
    if (![UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD].includes(actor.role as UserRole)) {
      throw new ForbiddenException('Cannot approve tasks');
    }
    await this.findOne(id, actor);
    const approval = await this.prisma.taskApproval.create({
      data: {
        taskId: id,
        actorId: actor.id,
        status: dto.status,
        comment: dto.comment,
      },
    });
    await this.prisma.task.update({
      where: { id },
      data: {
        status: dto.status === 'APPROVED' ? 'CLOSED' : 'REJECTED',
        completedAt: dto.status === 'APPROVED' ? new Date() : undefined,
      },
    });
    return approval;
  }

  async generateImplementationTasks(projectId: string, actorId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return [];

    const created: Array<{ id: string; title: string; taskNumber: string }> = [];
    for (const template of DEFAULT_IMPLEMENTATION_TASKS) {
      const taskNumber = await this.nextTaskNumber();
      const task = await this.prisma.task.create({
        data: {
          taskNumber,
          title: template.title,
          description: `Auto-generated implementation task for ${project.name}`,
          projectId,
          createdById: actorId,
          reporterId: actorId,
          estimatedHours: template.estimatedHours,
          priority: template.priority as TaskPriority,
          status: 'NEW',
          source: 'PROJECT',
          startDate: project.startDate || new Date(),
          dueDate: project.endDate || undefined,
          tags: ['implementation', 'auto'],
        },
      });
      created.push({ id: task.id, title: task.title, taskNumber: task.taskNumber });
    }
    return created;
  }

  async kanban(user: { id: string; role: string }, projectId?: string) {
    const tasks = await this.findAll(user, { projectId });
    const columns = [
      'NEW',
      'OPEN',
      'ASSIGNED',
      'IN_PROGRESS',
      'WAITING',
      'BLOCKED',
      'COMPLETED',
      'CLOSED',
    ];
    return columns.map((status) => ({
      status,
      tasks: tasks.filter((t) => t.status === status),
    }));
  }
}
