import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

const PROJECT_INCLUDE = {
  manager: { select: { id: true, name: true, avatarUrl: true } },
  members: {
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, department: true } } },
  },
  _count: { select: { tasks: true, entities: true, milestones: true } },
} satisfies Prisma.ProjectInclude;

@Injectable()
export class ProjectsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
  ) {}

  /** Visibility: admins/managers see everything; others only projects they belong to or manage. */
  private visibilityWhere(user: AuthUser): Prisma.ProjectWhereInput {
    if (user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER) return {};
    return {
      OR: [
        { managerId: user.id },
        { members: { some: { userId: user.id, canView: true } } },
      ],
    };
  }

  async list(user: AuthUser, query: { search?: string; status?: string; country?: string }) {
    return this.prisma.project.findMany({
      where: {
        AND: [
          this.visibilityWhere(user),
          query.search
            ? {
                OR: [
                  { name: { contains: query.search, mode: 'insensitive' } },
                  { code: { contains: query.search, mode: 'insensitive' } },
                  { client: { contains: query.search, mode: 'insensitive' } },
                ],
              }
            : {},
          query.status ? { status: query.status as any } : {},
          query.country ? { country: { equals: query.country, mode: 'insensitive' } } : {},
        ],
      },
      include: PROJECT_INCLUDE,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async get(user: AuthUser, id: string) {
    const project = await this.prisma.project.findFirst({
      where: { AND: [{ id }, this.visibilityWhere(user)] },
      include: {
        ...PROJECT_INCLUDE,
        entities: {
          include: {
            owner: { select: { id: true, name: true } },
            _count: { select: { tasks: true } },
          },
        },
        milestones: { orderBy: { dueDate: 'asc' }, include: { _count: { select: { tasks: true } } } },
        attachments: { include: { uploadedBy: { select: { id: true, name: true } } } },
      },
    });
    if (!project) throw new NotFoundException('Project not found or you do not have access');
    return project;
  }

  async create(user: AuthUser, dto: any) {
    // Duplicate name / code produces a clear error for the UI popup
    const dupName = await this.prisma.project.findFirst({
      where: { name: { equals: dto.name, mode: 'insensitive' } },
    });
    if (dupName) throw new BadRequestException(`A project named "${dto.name}" already exists`);
    const dupCode = await this.prisma.project.findFirst({
      where: { code: { equals: dto.code, mode: 'insensitive' } },
    });
    if (dupCode) throw new BadRequestException(`Project code "${dto.code}" is already in use`);

    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        code: dto.code,
        customerName: dto.customerName,
        client: dto.client,
        country: dto.country,
        state: dto.state,
        city: dto.city,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        managerId: dto.managerId ?? user.id,
        status: dto.status ?? 'PLANNING',
        type: dto.type,
        priority: dto.priority ?? 'MEDIUM',
        budget: dto.budget,
        currency: dto.currency,
        description: dto.description,
        color: dto.color,
        logoUrl: dto.logoUrl,
        modulesIncluded: dto.modulesIncluded ?? [],
        departments: dto.departments ?? [],
        tags: dto.tags ?? [],
        notes: dto.notes,
        autoGenerateTasks: dto.autoGenerateTasks ?? true,
        createdById: user.id,
        members: {
          create: (dto.memberIds ?? []).map((userId: string) => ({
            userId,
            canView: true,
            canCreate: true,
            canUpload: true,
          })),
        },
      },
      include: PROJECT_INCLUDE,
    });

    if (project.autoGenerateTasks) {
      await this.generateImplementationTasks(user, project.id);
    }

    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'Project',
      entityId: project.id, entityName: project.name,
      newValue: { code: project.code, status: project.status },
    });
    await this.notifications.notifyMany(
      (dto.memberIds ?? []).filter((id: string) => id !== user.id),
      {
        type: 'PROJECT_UPDATED',
        title: `You were added to project "${project.name}"`,
        link: `/projects/${project.id}`,
      },
    );
    return this.get(user, project.id);
  }

  /** Create the predefined implementation task plan from the default template. */
  private async generateImplementationTasks(user: AuthUser, projectId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return;
    const template = await this.prisma.taskTemplate.findFirst({
      where: { isDefault: true },
      include: { items: { orderBy: { order: 'asc' } } },
    });
    if (!template) return;

    const base = project.startDate ?? new Date();
    for (const item of template.items) {
      const start = new Date(base.getTime() + item.offsetDays * 86400000);
      const due = new Date(start.getTime() + item.durationDays * 86400000);
      await this.prisma.task.create({
        data: {
          title: item.title,
          description: item.description,
          projectId,
          priority: item.priority,
          status: 'NEW',
          source: 'PROJECT',
          type: 'DELIVERABLE',
          startDate: start,
          dueDate: due,
          estimatedHours: item.estimatedHours,
          createdById: user.id,
          reporterId: project.managerId ?? user.id,
        },
      });
    }
  }

  async update(user: AuthUser, id: string, dto: any) {
    const before = await this.get(user, id);
    await this.assertCanEdit(user, id);

    if (dto.name && dto.name.toLowerCase() !== before.name.toLowerCase()) {
      const dup = await this.prisma.project.findFirst({
        where: { name: { equals: dto.name, mode: 'insensitive' }, NOT: { id } },
      });
      if (dup) throw new BadRequestException(`A project named "${dto.name}" already exists`);
    }
    if (dto.code && dto.code.toLowerCase() !== before.code.toLowerCase()) {
      const dup = await this.prisma.project.findFirst({
        where: { code: { equals: dto.code, mode: 'insensitive' }, NOT: { id } },
      });
      if (dup) throw new BadRequestException(`Project code "${dto.code}" is already in use`);
    }

    const data: Prisma.ProjectUpdateInput = {};
    for (const key of [
      'name', 'code', 'customerName', 'client', 'country', 'state', 'city', 'status', 'type',
      'priority', 'budget', 'currency', 'description', 'color', 'logoUrl', 'modulesIncluded',
      'departments', 'tags', 'notes',
    ]) {
      if (dto[key] !== undefined) (data as any)[key] = dto[key];
    }
    if (dto.startDate !== undefined) data.startDate = dto.startDate ? new Date(dto.startDate) : null;
    if (dto.endDate !== undefined) data.endDate = dto.endDate ? new Date(dto.endDate) : null;
    if (dto.managerId !== undefined) {
      data.manager = dto.managerId ? { connect: { id: dto.managerId } } : { disconnect: true };
    }

    const project = await this.prisma.project.update({ where: { id }, data, include: PROJECT_INCLUDE });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'Project', entityId: id, entityName: project.name,
      oldValue: { status: before.status, priority: before.priority },
      newValue: { status: project.status, priority: project.priority },
    });
    const memberIds = project.members.map((m) => m.userId).filter((uid) => uid !== user.id);
    await this.notifications.notifyMany(memberIds, {
      type: 'PROJECT_UPDATED',
      title: `Project "${project.name}" was updated`,
      link: `/projects/${project.id}`,
    });
    return project;
  }

  async remove(user: AuthUser, id: string) {
    if (user.role !== Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only a Super Admin can delete projects');
    }
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');
    await this.prisma.project.delete({ where: { id } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entityType: 'Project',
      entityId: id, entityName: project.name,
      oldValue: { code: project.code, status: project.status },
    });
    return { ok: true };
  }

  // ─────────── Members & permissions ───────────

  async setMembers(user: AuthUser, projectId: string, members: Array<{
    userId: string; canView?: boolean; canEdit?: boolean; canDelete?: boolean;
    canCreate?: boolean; canUpload?: boolean; canApprove?: boolean;
  }>) {
    await this.assertCanEdit(user, projectId);
    const existing = await this.prisma.projectMember.findMany({ where: { projectId } });
    const keepIds = new Set(members.map((m) => m.userId));
    const removed = existing.filter((m) => !keepIds.has(m.userId));
    await this.prisma.projectMember.deleteMany({
      where: { projectId, userId: { in: removed.map((m) => m.userId) } },
    });
    for (const m of members) {
      await this.prisma.projectMember.upsert({
        where: { projectId_userId: { projectId, userId: m.userId } },
        update: {
          canView: m.canView ?? true, canEdit: m.canEdit ?? false, canDelete: m.canDelete ?? false,
          canCreate: m.canCreate ?? true, canUpload: m.canUpload ?? true, canApprove: m.canApprove ?? false,
        },
        create: {
          projectId, userId: m.userId,
          canView: m.canView ?? true, canEdit: m.canEdit ?? false, canDelete: m.canDelete ?? false,
          canCreate: m.canCreate ?? true, canUpload: m.canUpload ?? true, canApprove: m.canApprove ?? false,
        },
      });
    }
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'ProjectMember', entityId: projectId,
      newValue: { memberCount: members.length },
    });
    return this.get(user, projectId);
  }

  // ─────────── Milestones ───────────

  async addMilestone(user: AuthUser, projectId: string, dto: any) {
    await this.get(user, projectId);
    const milestone = await this.prisma.milestone.create({
      data: {
        projectId,
        name: dto.name,
        description: dto.description,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'Milestone',
      entityId: milestone.id, entityName: milestone.name,
    });
    return milestone;
  }

  async updateMilestone(user: AuthUser, id: string, dto: any) {
    const milestone = await this.prisma.milestone.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        dueDate: dto.dueDate !== undefined ? (dto.dueDate ? new Date(dto.dueDate) : null) : undefined,
        completed: dto.completed,
      },
    });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'Milestone',
      entityId: id, entityName: milestone.name,
    });
    return milestone;
  }

  async removeMilestone(user: AuthUser, id: string) {
    await this.prisma.milestone.delete({ where: { id } });
    await this.audit.log({ userId: user.id, action: 'DELETE', entityType: 'Milestone', entityId: id });
    return { ok: true };
  }

  /** Recalculate progress = completed tasks / total tasks × 100 (also flags delays). */
  async recalcProgress(projectId: string) {
    const [total, completed] = await Promise.all([
      this.prisma.task.count({ where: { projectId, archived: false, parentId: null } }),
      this.prisma.task.count({
        where: { projectId, archived: false, parentId: null, status: { in: ['COMPLETED', 'CLOSED'] } },
      }),
    ]);
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return;
    let status = project.status;
    if (progress === 100 && total > 0 && status !== 'CANCELLED') status = 'COMPLETED';
    else if (
      project.endDate && project.endDate < new Date() && progress < 100 &&
      status !== 'COMPLETED' && status !== 'CANCELLED' && status !== 'ON_HOLD'
    ) {
      status = 'DELAYED';
    }
    await this.prisma.project.update({ where: { id: projectId }, data: { progress, status } });
  }

  private async assertCanEdit(user: AuthUser, projectId: string) {
    if (user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER) return;
    const membership = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (project?.managerId === user.id) return;
    if (!membership?.canEdit) {
      throw new ForbiddenException('You do not have edit permission on this project');
    }
  }
}
