import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditAction, Prisma, Task, TaskSource, TaskStatus, UserRole } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { AuditLogService } from '../audit-log/audit-log.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

const PROJECT_INCLUDE = {
  projectManager: { select: { id: true, name: true, profilePictureUrl: true } },
  createdBy: { select: { id: true, name: true } },
  members: { include: { user: { select: { id: true, name: true, profilePictureUrl: true, role: true } } } },
  teamAccess: { include: { team: { select: { id: true, name: true, color: true } } } },
  entities: true,
  milestones: true,
  _count: { select: { tasks: true, entities: true } },
} satisfies Prisma.ProjectInclude;

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private canSeeAllProjects(role: UserRole) {
    return role === UserRole.SUPER_ADMIN || role === UserRole.MANAGER;
  }

  async list(user: AuthenticatedUser) {
    const where: Prisma.ProjectWhereInput = {
      organizationId: user.organizationId,
      deletedAt: null,
    };

    if (!this.canSeeAllProjects(user.role)) {
      const teamIds = (
        await this.prisma.teamMember.findMany({ where: { userId: user.id }, select: { teamId: true } })
      ).map((t) => t.teamId);

      where.OR = [
        { members: { some: { userId: user.id } } },
        { teamAccess: { some: { teamId: { in: teamIds } } } },
        { createdById: user.id },
      ];
    }

    return this.prisma.project.findMany({
      where,
      include: PROJECT_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(user: AuthenticatedUser, id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, organizationId: user.organizationId, deletedAt: null },
      include: PROJECT_INCLUDE,
    });
    if (!project) throw new NotFoundException('Project not found.');

    if (!this.canSeeAllProjects(user.role)) {
      const isMember = project.members.some((m) => m.userId === user.id);
      const teamIds = (
        await this.prisma.teamMember.findMany({ where: { userId: user.id }, select: { teamId: true } })
      ).map((t) => t.teamId);
      const hasTeamAccess = project.teamAccess.some((ta) => teamIds.includes(ta.teamId));
      if (!isMember && !hasTeamAccess && project.createdById !== user.id) {
        throw new ForbiddenException('You do not have access to this project.');
      }
    }

    return project;
  }

  async create(user: AuthenticatedUser, dto: CreateProjectDto) {
    const duplicate = await this.prisma.project.findFirst({
      where: {
        organizationId: user.organizationId,
        deletedAt: null,
        OR: [{ name: dto.name }, { code: dto.code }],
      },
    });
    if (duplicate) {
      const field = duplicate.name === dto.name ? 'name' : 'code';
      throw new ConflictException(`A project with the same ${field} already exists.`);
    }

    const project = await this.prisma.project.create({
      data: {
        organizationId: user.organizationId,
        name: dto.name,
        code: dto.code,
        customerName: dto.customerName,
        client: dto.client,
        country: dto.country,
        state: dto.state,
        city: dto.city,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        projectManagerId: dto.projectManagerId,
        status: dto.status,
        type: dto.type,
        priority: dto.priority,
        budget: dto.budget,
        currency: dto.currency,
        description: dto.description,
        color: dto.color,
        logoUrl: dto.logoUrl,
        modulesIncluded: dto.modulesIncluded ?? [],
        tags: dto.tags ?? [],
        notes: dto.notes,
        createdById: user.id,
        members: dto.memberIds
          ? { create: dto.memberIds.map((userId) => ({ userId, canEdit: false })) }
          : undefined,
        teamAccess: dto.teamIds ? { create: dto.teamIds.map((teamId) => ({ teamId })) } : undefined,
      },
      include: PROJECT_INCLUDE,
    });

    // Ensure the project manager themselves has full edit access.
    if (dto.projectManagerId) {
      await this.prisma.projectMember.upsert({
        where: { projectId_userId: { projectId: project.id, userId: dto.projectManagerId } },
        update: { canEdit: true, canApproveTasks: true, canCreateTasks: true },
        create: {
          projectId: project.id,
          userId: dto.projectManagerId,
          canEdit: true,
          canApproveTasks: true,
        },
      });
    }

    if (dto.applyDefaultTemplate !== false) {
      await this.generateTasksFromDefaultTemplate(project.id, user);
    }

    await this.auditLog.record({
      organizationId: user.organizationId,
      userId: user.id,
      action: AuditAction.CREATE,
      entityType: 'Project',
      entityId: project.id,
      newValue: { name: project.name, code: project.code },
    });

    return this.findById(user, project.id);
  }

  async generateTasksFromDefaultTemplate(projectId: string, user: AuthenticatedUser) {
    const template = await this.prisma.taskTemplate.findFirst({
      where: { organizationId: user.organizationId, isDefault: true },
      include: { items: { orderBy: { order: 'asc' } } },
    });
    if (!template || template.items.length === 0) return [];

    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return [];

    const startBase = project.startDate ?? new Date();
    const lastTask = await this.prisma.task.findFirst({
      where: { organizationId: user.organizationId },
      orderBy: { createdAt: 'desc' },
      select: { taskNumber: true },
    });
    let counter = lastTask ? parseInt(lastTask.taskNumber.replace('TSK-', ''), 10) + 1 : 1;

    const created: Task[] = [];
    for (const item of template.items) {
      const startDate = new Date(startBase);
      startDate.setDate(startDate.getDate() + item.offsetDaysFromStart);
      const dueDate = new Date(startDate);
      dueDate.setDate(dueDate.getDate() + item.durationDays);

      const task = await this.prisma.task.create({
        data: {
          organizationId: user.organizationId,
          taskNumber: `TSK-${String(counter++).padStart(5, '0')}`,
          title: item.title,
          description: item.description ?? `Auto-generated from "${template.name}" template.`,
          projectId,
          priority: item.defaultPriority,
          status: TaskStatus.NEW,
          source: TaskSource.PROJECT,
          startDate,
          dueDate,
          reporterId: project.projectManagerId ?? user.id,
          createdById: user.id,
        },
      });
      created.push(task);
    }
    return created;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateProjectDto) {
    const existing = await this.findById(user, id);

    if (dto.name || dto.code) {
      const duplicate = await this.prisma.project.findFirst({
        where: {
          organizationId: user.organizationId,
          deletedAt: null,
          id: { not: id },
          OR: [dto.name ? { name: dto.name } : undefined, dto.code ? { code: dto.code } : undefined].filter(
            Boolean,
          ) as Prisma.ProjectWhereInput[],
        },
      });
      if (duplicate) {
        const field = duplicate.name === dto.name ? 'name' : 'code';
        throw new ConflictException(`A project with the same ${field} already exists.`);
      }
    }

    const project = await this.prisma.project.update({
      where: { id },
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
        projectManagerId: dto.projectManagerId,
        status: dto.status,
        type: dto.type,
        priority: dto.priority,
        budget: dto.budget,
        currency: dto.currency,
        description: dto.description,
        color: dto.color,
        logoUrl: dto.logoUrl,
        modulesIncluded: dto.modulesIncluded,
        tags: dto.tags,
        notes: dto.notes,
      },
      include: PROJECT_INCLUDE,
    });

    await this.auditLog.record({
      organizationId: user.organizationId,
      userId: user.id,
      action: AuditAction.UPDATE,
      entityType: 'Project',
      entityId: id,
      oldValue: { name: existing.name, status: existing.status },
      newValue: { name: project.name, status: project.status },
    });

    return project;
  }

  async addMembers(user: AuthenticatedUser, id: string, memberIds: string[]) {
    await this.findById(user, id);
    await this.prisma.projectMember.createMany({
      data: memberIds.map((userId) => ({ projectId: id, userId })),
      skipDuplicates: true,
    });
    return this.findById(user, id);
  }

  async addTeamAccess(user: AuthenticatedUser, id: string, teamIds: string[]) {
    await this.findById(user, id);
    await this.prisma.projectTeamAccess.createMany({
      data: teamIds.map((teamId) => ({ projectId: id, teamId })),
      skipDuplicates: true,
    });
    return this.findById(user, id);
  }

  async updateMemberPermissions(
    user: AuthenticatedUser,
    id: string,
    memberUserId: string,
    permissions: Partial<{
      canView: boolean;
      canEdit: boolean;
      canDelete: boolean;
      canCreateTasks: boolean;
      canUploadFiles: boolean;
      canApproveTasks: boolean;
    }>,
  ) {
    await this.findById(user, id);
    return this.prisma.projectMember.update({
      where: { projectId_userId: { projectId: id, userId: memberUserId } },
      data: permissions,
    });
  }

  async remove(user: AuthenticatedUser, id: string) {
    if (user.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a Super Admin can delete projects.');
    }
    await this.findById(user, id);
    await this.prisma.project.update({ where: { id }, data: { deletedAt: new Date() } });
    await this.auditLog.record({
      organizationId: user.organizationId,
      userId: user.id,
      action: AuditAction.DELETE,
      entityType: 'Project',
      entityId: id,
    });
    return { success: true };
  }

  async recalculateProgress(projectId: string) {
    const [total, completed] = await Promise.all([
      this.prisma.task.count({ where: { projectId, deletedAt: null } }),
      this.prisma.task.count({
        where: { projectId, deletedAt: null, status: { in: ['COMPLETED', 'CLOSED'] } },
      }),
    ]);
    const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
    await this.prisma.project.update({ where: { id: projectId }, data: { progressPercent } });
    return progressPercent;
  }
}
