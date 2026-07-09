import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, TaskStatus } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';

const TASK_LIST_INCLUDE = {
  project: { select: { id: true, name: true, code: true, color: true } },
  entity: { select: { id: true, name: true, code: true } },
  team: { select: { id: true, name: true, color: true } },
  assignee: { select: { id: true, name: true, avatarUrl: true } },
  reporter: { select: { id: true, name: true } },
  milestone: { select: { id: true, name: true } },
  _count: { select: { subtasks: true, comments: true, attachments: true, checklist: true } },
} satisfies Prisma.TaskInclude;

const DONE_STATUSES: TaskStatus[] = ['COMPLETED', 'CLOSED'];

export interface TaskFilters {
  view?: 'my' | 'today' | 'overdue' | 'completed' | 'waiting' | 'blocked' | 'archived' | 'all';
  projectId?: string;
  entityId?: string;
  teamId?: string;
  assigneeId?: string;
  status?: string;
  priority?: string;
  search?: string;
  milestoneId?: string;
}

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
    private projects: ProjectsService,
  ) {}

  /**
   * Task visibility:
   * - Super Admin / Manager: everything
   * - Team Lead: tasks in their teams/projects + assigned/reported/created by them
   * - Employee: individual tasks assigned to them + team tasks of teams they belong to
   */
  private visibilityWhere(user: AuthUser): Prisma.TaskWhereInput {
    if (user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER) return {};
    const personal: Prisma.TaskWhereInput[] = [
      { assigneeId: user.id },
      { reporterId: user.id },
      { createdById: user.id },
      { team: { members: { some: { userId: user.id } } } },
    ];
    if (user.role === Role.TEAM_LEAD) {
      personal.push(
        { team: { managerId: user.id } },
        { project: { members: { some: { userId: user.id, canView: true } } } },
        { project: { managerId: user.id } },
      );
    }
    return { OR: personal };
  }

  async list(user: AuthUser, filters: TaskFilters) {
    const now = new Date();
    const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now); endOfDay.setHours(23, 59, 59, 999);

    const viewWhere: Prisma.TaskWhereInput = (() => {
      switch (filters.view) {
        case 'my':
          return { assigneeId: user.id, archived: false };
        case 'today':
          return { assigneeId: user.id, archived: false, dueDate: { gte: startOfDay, lte: endOfDay } };
        case 'overdue':
          return { archived: false, dueDate: { lt: startOfDay }, status: { notIn: [...DONE_STATUSES, 'CANCELLED', 'REJECTED'] } };
        case 'completed':
          return { archived: false, status: { in: DONE_STATUSES } };
        case 'waiting':
          return { archived: false, status: 'WAITING' };
        case 'blocked':
          return { archived: false, status: 'BLOCKED' };
        case 'archived':
          return { archived: true };
        default:
          return { archived: false };
      }
    })();

    return this.prisma.task.findMany({
      where: {
        AND: [
          this.visibilityWhere(user),
          viewWhere,
          filters.projectId ? { projectId: filters.projectId } : {},
          filters.entityId ? { entityId: filters.entityId } : {},
          filters.teamId ? { teamId: filters.teamId } : {},
          filters.assigneeId ? { assigneeId: filters.assigneeId } : {},
          filters.status ? { status: filters.status as TaskStatus } : {},
          filters.priority ? { priority: filters.priority as any } : {},
          filters.milestoneId ? { milestoneId: filters.milestoneId } : {},
          filters.search
            ? {
                OR: [
                  { title: { contains: filters.search, mode: 'insensitive' } },
                  { description: { contains: filters.search, mode: 'insensitive' } },
                  { tags: { has: filters.search } },
                ],
              }
            : {},
        ],
      },
      include: TASK_LIST_INCLUDE,
      orderBy: [{ dueDate: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }],
      take: 500,
    });
  }

  async get(user: AuthUser, id: string) {
    const task = await this.prisma.task.findFirst({
      where: { AND: [{ id }, this.visibilityWhere(user)] },
      include: {
        ...TASK_LIST_INCLUDE,
        createdBy: { select: { id: true, name: true } },
        parent: { select: { id: true, taskNumber: true, title: true, status: true } },
        subtasks: {
          include: { assignee: { select: { id: true, name: true, avatarUrl: true } } },
          orderBy: { createdAt: 'asc' },
        },
        checklist: { orderBy: { order: 'asc' } },
        comments: {
          include: { author: { select: { id: true, name: true, avatarUrl: true } } },
          orderBy: { createdAt: 'asc' },
        },
        attachments: {
          include: { uploadedBy: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        timeLogs: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { startedAt: 'desc' },
        },
        approvals: {
          include: { approver: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        dependsOn: { include: { blocker: { select: { id: true, taskNumber: true, title: true, status: true } } } },
        blocking: { include: { task: { select: { id: true, taskNumber: true, title: true, status: true } } } },
      },
    });
    if (!task) throw new NotFoundException('Task not found or you do not have access');

    const history = await this.prisma.auditLog.findMany({
      where: { entityType: 'Task', entityId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { id: true, name: true } } },
    });
    return { ...task, history };
  }

  async create(user: AuthUser, dto: any) {
    if (!dto.title?.trim()) throw new BadRequestException('Task title is required');

    // duplicate guard: same title within same project/entity scope
    if (dto.projectId) {
      const dup = await this.prisma.task.findFirst({
        where: {
          projectId: dto.projectId,
          entityId: dto.entityId ?? null,
          archived: false,
          title: { equals: dto.title.trim(), mode: 'insensitive' },
        },
      });
      if (dup) {
        throw new BadRequestException(
          `A task titled "${dto.title.trim()}" already exists in this project scope`,
        );
      }
    }

    const task = await this.prisma.task.create({
      data: {
        title: dto.title.trim(),
        description: dto.description,
        projectId: dto.projectId,
        entityId: dto.entityId,
        teamId: dto.teamId,
        module: dto.module,
        sprint: dto.sprint,
        type: dto.type ?? 'TASK',
        milestoneId: dto.milestoneId,
        parentId: dto.parentId,
        assigneeId: dto.assigneeId,
        reporterId: dto.reporterId ?? user.id,
        createdById: user.id,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        estimatedHours: dto.estimatedHours,
        priority: dto.priority ?? 'MEDIUM',
        status: dto.status ?? (dto.assigneeId ? 'ASSIGNED' : 'NEW'),
        source: dto.source ?? 'MANUAL',
        tags: dto.tags ?? [],
        approvalRequired: dto.approvalRequired ?? false,
        recurrence: dto.recurrence ?? 'NONE',
        reminderAt: dto.reminderAt ? new Date(dto.reminderAt) : undefined,
        sourceRef: dto.sourceRef,
        checklist: dto.checklist
          ? { create: dto.checklist.map((c: any, i: number) => ({ title: c.title ?? c, order: i })) }
          : undefined,
      },
      include: TASK_LIST_INCLUDE,
    });

    if (dto.dependsOnIds?.length) {
      await this.prisma.taskDependency.createMany({
        data: dto.dependsOnIds.map((blockerId: string) => ({ taskId: task.id, blockerId })),
        skipDuplicates: true,
      });
    }

    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'Task',
      entityId: task.id, entityName: task.title,
      newValue: { status: task.status, priority: task.priority, source: task.source },
    });

    if (task.assigneeId && task.assigneeId !== user.id) {
      await this.notifications.notify({
        userId: task.assigneeId,
        type: 'TASK_ASSIGNED',
        title: `You were assigned "${task.title}"`,
        body: `TF-${task.taskNumber} · assigned by ${user.name}`,
        link: `/tasks/${task.id}`,
      });
    }
    if (task.teamId) {
      const members = await this.prisma.teamMember.findMany({ where: { teamId: task.teamId } });
      await this.notifications.notifyMany(
        members.map((m) => m.userId).filter((id) => id !== user.id),
        {
          type: 'SYSTEM',
          title: `New team task: "${task.title}"`,
          body: `Created by ${user.name}`,
          link: `/tasks/${task.id}`,
        },
      );
    }
    if (task.projectId) await this.projects.recalcProgress(task.projectId);
    return task;
  }

  async update(user: AuthUser, id: string, dto: any) {
    const before = await this.prisma.task.findFirst({
      where: { AND: [{ id }, this.visibilityWhere(user)] },
    });
    if (!before) throw new NotFoundException('Task not found or you do not have access');

    const data: Prisma.TaskUpdateInput = {};
    for (const key of [
      'title', 'description', 'module', 'sprint', 'type', 'priority', 'status', 'tags',
      'completionPct', 'approvalRequired', 'recurrence', 'archived', 'estimatedHours',
      'actualHours', 'sourceRef',
    ]) {
      if (dto[key] !== undefined) (data as any)[key] = dto[key];
    }
    for (const [key, rel] of [
      ['projectId', 'project'], ['entityId', 'entity'], ['teamId', 'team'],
      ['milestoneId', 'milestone'], ['assigneeId', 'assignee'], ['reporterId', 'reporter'],
      ['parentId', 'parent'],
    ] as const) {
      if (dto[key] !== undefined) {
        (data as any)[rel] = dto[key] ? { connect: { id: dto[key] } } : { disconnect: true };
      }
    }
    for (const key of ['startDate', 'dueDate', 'reminderAt'] as const) {
      if (dto[key] !== undefined) (data as any)[key] = dto[key] ? new Date(dto[key]) : null;
    }

    // status transitions
    if (dto.status && dto.status !== before.status) {
      if (DONE_STATUSES.includes(dto.status)) {
        if (before.approvalRequired && user.role === Role.EMPLOYEE && dto.status === 'CLOSED') {
          throw new ForbiddenException('This task requires approval before it can be closed');
        }
        data.completedAt = new Date();
        data.completionPct = 100;
      } else {
        data.completedAt = null;
      }
      if (dto.status === 'ASSIGNED' && !before.assigneeId && !dto.assigneeId) {
        data.status = 'OPEN';
      }
    }

    const task = await this.prisma.task.update({ where: { id }, data, include: TASK_LIST_INCLUDE });

    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'Task', entityId: id, entityName: task.title,
      oldValue: {
        status: before.status, priority: before.priority,
        assigneeId: before.assigneeId, completionPct: before.completionPct,
      },
      newValue: {
        status: task.status, priority: task.priority,
        assigneeId: task.assigneeId, completionPct: task.completionPct,
      },
    });

    if (dto.assigneeId && dto.assigneeId !== before.assigneeId && dto.assigneeId !== user.id) {
      await this.notifications.notify({
        userId: dto.assigneeId,
        type: 'TASK_ASSIGNED',
        title: `You were assigned "${task.title}"`,
        link: `/tasks/${task.id}`,
      });
    }
    if (dto.status && DONE_STATUSES.includes(dto.status) && !DONE_STATUSES.includes(before.status)) {
      const notifyIds = [task.reporter?.id, before.createdById].filter(
        (uid): uid is string => !!uid && uid !== user.id,
      );
      await this.notifications.notifyMany(notifyIds, {
        type: 'TASK_COMPLETED',
        title: `"${task.title}" was completed by ${user.name}`,
        link: `/tasks/${task.id}`,
      });
      if (task.approvalRequired) {
        const approverIds = await this.findApprovers(task);
        await this.notifications.notifyMany(approverIds.filter((uid) => uid !== user.id), {
          type: 'APPROVAL_REQUIRED',
          title: `"${task.title}" is waiting for your approval`,
          link: `/tasks/${task.id}`,
        });
      }
      // recurring tasks spawn the next occurrence on completion
      if (task.recurrence !== 'NONE') await this.spawnNextOccurrence(user, task);
    }

    if (task.project?.id) await this.projects.recalcProgress(task.project.id);
    if (before.projectId && before.projectId !== task.project?.id) {
      await this.projects.recalcProgress(before.projectId);
    }
    return task;
  }

  private async findApprovers(task: { projectId?: string | null; teamId?: string | null }) {
    const ids: string[] = [];
    if (task.projectId) {
      const project = await this.prisma.project.findUnique({ where: { id: task.projectId } });
      if (project?.managerId) ids.push(project.managerId);
      const approvers = await this.prisma.projectMember.findMany({
        where: { projectId: task.projectId, canApprove: true },
      });
      ids.push(...approvers.map((a) => a.userId));
    }
    if (task.teamId) {
      const team = await this.prisma.team.findUnique({ where: { id: task.teamId } });
      if (team?.managerId) ids.push(team.managerId);
    }
    return [...new Set(ids)];
  }

  private async spawnNextOccurrence(user: AuthUser, task: any) {
    const days: Record<string, number> = { DAILY: 1, WEEKLY: 7, BIWEEKLY: 14, MONTHLY: 30, QUARTERLY: 90 };
    const offset = days[task.recurrence];
    if (!offset) return;
    const baseDue = task.dueDate ? new Date(task.dueDate) : new Date();
    await this.prisma.task.create({
      data: {
        title: task.title,
        description: task.description,
        projectId: task.project?.id ?? null,
        entityId: task.entity?.id ?? null,
        teamId: task.team?.id ?? null,
        assigneeId: task.assignee?.id ?? null,
        reporterId: task.reporter?.id ?? null,
        createdById: user.id,
        priority: task.priority,
        status: task.assignee?.id ? 'ASSIGNED' : 'NEW',
        source: 'RECURRING',
        recurrence: task.recurrence,
        estimatedHours: task.estimatedHours,
        dueDate: new Date(baseDue.getTime() + offset * 86400000),
        startDate: new Date(),
        tags: task.tags ?? [],
      },
    });
  }

  async remove(user: AuthUser, id: string) {
    if (user.role === Role.EMPLOYEE) {
      throw new ForbiddenException('Employees cannot delete tasks');
    }
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    await this.prisma.task.delete({ where: { id } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entityType: 'Task', entityId: id, entityName: task.title,
      oldValue: { status: task.status },
    });
    if (task.projectId) await this.projects.recalcProgress(task.projectId);
    return { ok: true };
  }

  // ─────────── Comments ───────────

  async addComment(user: AuthUser, taskId: string, dto: { body: string; mentions?: string[] }) {
    const task = await this.prisma.task.findFirst({
      where: { AND: [{ id: taskId }, this.visibilityWhere(user)] },
    });
    if (!task) throw new NotFoundException('Task not found');
    const comment = await this.prisma.comment.create({
      data: { taskId, authorId: user.id, body: dto.body, mentions: dto.mentions ?? [] },
      include: { author: { select: { id: true, name: true, avatarUrl: true } } },
    });

    const notifyIds = [task.assigneeId, task.reporterId, task.createdById]
      .filter((uid): uid is string => !!uid && uid !== user.id);
    await this.notifications.notifyMany(notifyIds, {
      type: 'COMMENT_ADDED',
      title: `${user.name} commented on "${task.title}"`,
      body: dto.body.slice(0, 140),
      link: `/tasks/${taskId}`,
    });
    if (dto.mentions?.length) {
      await this.notifications.notifyMany(dto.mentions.filter((uid) => uid !== user.id), {
        type: 'MENTION',
        title: `${user.name} mentioned you on "${task.title}"`,
        link: `/tasks/${taskId}`,
      });
    }
    return comment;
  }

  async reactToComment(user: AuthUser, commentId: string, emoji: string) {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('Comment not found');
    const reactions = (comment.reactions as Record<string, string[]>) ?? {};
    const users = new Set(reactions[emoji] ?? []);
    users.has(user.id) ? users.delete(user.id) : users.add(user.id);
    reactions[emoji] = [...users];
    if (reactions[emoji].length === 0) delete reactions[emoji];
    return this.prisma.comment.update({
      where: { id: commentId },
      data: { reactions },
      include: { author: { select: { id: true, name: true, avatarUrl: true } } },
    });
  }

  // ─────────── Checklist ───────────

  async addChecklistItem(user: AuthUser, taskId: string, title: string) {
    const count = await this.prisma.checklistItem.count({ where: { taskId } });
    return this.prisma.checklistItem.create({ data: { taskId, title, order: count } });
  }

  async toggleChecklistItem(user: AuthUser, itemId: string, done: boolean) {
    return this.prisma.checklistItem.update({ where: { id: itemId }, data: { done } });
  }

  async removeChecklistItem(user: AuthUser, itemId: string) {
    await this.prisma.checklistItem.delete({ where: { id: itemId } });
    return { ok: true };
  }

  // ─────────── Time tracking ───────────

  async logTime(user: AuthUser, taskId: string, dto: { hours: number; note?: string; startedAt?: string }) {
    const startedAt = dto.startedAt ? new Date(dto.startedAt) : new Date();
    const log = await this.prisma.timeLog.create({
      data: {
        taskId, userId: user.id, hours: dto.hours, note: dto.note,
        startedAt, endedAt: new Date(startedAt.getTime() + dto.hours * 3600000),
      },
      include: { user: { select: { id: true, name: true } } },
    });
    const agg = await this.prisma.timeLog.aggregate({ where: { taskId }, _sum: { hours: true } });
    await this.prisma.task.update({
      where: { id: taskId },
      data: { actualHours: agg._sum.hours ?? 0 },
    });
    return log;
  }

  // ─────────── Approvals ───────────

  async approve(user: AuthUser, taskId: string, approved: boolean, note?: string) {
    if (user.role === Role.EMPLOYEE) {
      throw new ForbiddenException('Employees cannot approve tasks');
    }
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    const record = await this.prisma.taskApproval.create({
      data: { taskId, approverId: user.id, approved, note },
      include: { approver: { select: { id: true, name: true } } },
    });
    await this.prisma.task.update({
      where: { id: taskId },
      data: { status: approved ? 'CLOSED' : 'REJECTED' },
    });
    await this.audit.log({
      userId: user.id, action: approved ? 'APPROVE' : 'REJECT', entityType: 'Task',
      entityId: taskId, entityName: task.title, newValue: { note },
    });
    if (task.assigneeId && task.assigneeId !== user.id) {
      await this.notifications.notify({
        userId: task.assigneeId,
        type: approved ? 'TASK_COMPLETED' : 'SYSTEM',
        title: `"${task.title}" was ${approved ? 'approved' : 'rejected'} by ${user.name}`,
        body: note,
        link: `/tasks/${taskId}`,
      });
    }
    if (task.projectId) await this.projects.recalcProgress(task.projectId);
    return record;
  }

  // ─────────── Dependencies ───────────

  async addDependency(user: AuthUser, taskId: string, blockerId: string) {
    if (taskId === blockerId) throw new BadRequestException('A task cannot depend on itself');
    return this.prisma.taskDependency.create({
      data: { taskId, blockerId },
      include: { blocker: { select: { id: true, taskNumber: true, title: true, status: true } } },
    });
  }

  async removeDependency(user: AuthUser, dependencyId: string) {
    await this.prisma.taskDependency.delete({ where: { id: dependencyId } });
    return { ok: true };
  }

  // ─────────── Excel import (rows parsed client-side) ───────────

  async importRows(user: AuthUser, rows: any[], projectId?: string) {
    const created: string[] = [];
    const skipped: Array<{ title: string; reason: string }> = [];
    for (const row of rows) {
      const title = String(row.title ?? row.Title ?? '').trim();
      if (!title) {
        skipped.push({ title: '(empty)', reason: 'Missing title' });
        continue;
      }
      try {
        const task = await this.create(user, {
          title,
          description: row.description ?? row.Description,
          projectId: projectId ?? row.projectId,
          priority: (row.priority ?? row.Priority ?? 'MEDIUM').toString().toUpperCase(),
          dueDate: row.dueDate ?? row.DueDate,
          startDate: row.startDate ?? row.StartDate,
          estimatedHours: row.estimatedHours ? Number(row.estimatedHours) : undefined,
          source: 'EXCEL_IMPORT',
          tags: typeof row.tags === 'string' ? row.tags.split(',').map((t: string) => t.trim()) : row.tags,
        });
        created.push(task.id);
      } catch (e: any) {
        skipped.push({ title, reason: e.message ?? 'Failed' });
      }
    }
    await this.audit.log({
      userId: user.id, action: 'IMPORT', entityType: 'Task',
      newValue: { created: created.length, skipped: skipped.length },
    });
    return { created: created.length, skipped };
  }
}
