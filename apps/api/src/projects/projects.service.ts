import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { UserRole } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { TasksService } from '../tasks/tasks.service';
import { CreateProjectDto, ProjectMembersDto, UpdateProjectDto } from './dto';

@Injectable()
export class ProjectsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    @Inject(forwardRef(() => TasksService))
    private tasks: TasksService,
  ) {}

  private async assertAccess(projectId: string, user: { id: string; role: string }) {
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.MANAGER) return;
    const member = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!member && project?.managerId !== user.id) {
      throw new ForbiddenException('You do not have access to this project');
    }
  }

  async findAll(user: { id: string; role: string }) {
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.MANAGER) {
      return this.prisma.project.findMany({
        orderBy: { updatedAt: 'desc' },
        include: {
          manager: { select: { id: true, name: true, email: true } },
          _count: { select: { tasks: true, entities: true, members: true } },
        },
      });
    }

    return this.prisma.project.findMany({
      where: {
        OR: [
          { managerId: user.id },
          { members: { some: { userId: user.id } } },
        ],
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        _count: { select: { tasks: true, entities: true, members: true } },
      },
    });
  }

  async findOne(id: string, user: { id: string; role: string }) {
    await this.assertAccess(id, user);
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: { include: { user: { select: { id: true, name: true, email: true, role: true, department: true } } } },
        entities: true,
        milestones: true,
        permissions: true,
        _count: { select: { tasks: true } },
      },
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async create(dto: CreateProjectDto, actor: { id: string; role: string }) {
    const nameExists = await this.prisma.project.findUnique({ where: { name: dto.name } });
    if (nameExists) throw new BadRequestException('Project name already exists');
    const codeExists = await this.prisma.project.findUnique({ where: { code: dto.code } });
    if (codeExists) throw new BadRequestException('Project code already exists');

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
        managerId: dto.managerId || actor.id,
        status: dto.status || 'PLANNING',
        type: dto.type,
        priority: dto.priority || 'MEDIUM',
        budget: dto.budget,
        currency: dto.currency || 'USD',
        description: dto.description,
        color: dto.color || '#0F766E',
        logoUrl: dto.logoUrl,
        modulesIncluded: dto.modulesIncluded || [],
        departments: dto.departments || [],
        tags: dto.tags || [],
        notes: dto.notes,
        members: dto.memberIds?.length
          ? { create: dto.memberIds.map((userId) => ({ userId })) }
          : undefined,
      },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: true,
      },
    });

    await this.prisma.activity.create({
      data: {
        type: 'PROJECT_CREATED',
        message: `Project "${project.name}" created`,
        userId: actor.id,
        projectId: project.id,
      },
    });

    await this.audit.log({
      action: 'CREATE',
      entityType: 'Project',
      entityId: project.id,
      userId: actor.id,
      newValue: { name: project.name, code: project.code },
    });

    if (dto.autoGenerateTasks !== false) {
      await this.tasks.generateImplementationTasks(project.id, actor.id);
    }

    await this.recalculateProgress(project.id);
    return this.findOne(project.id, actor);
  }

  async update(id: string, dto: UpdateProjectDto, actor: { id: string; role: string }) {
    await this.assertAccess(id, actor);
    if (dto.name) {
      const dup = await this.prisma.project.findFirst({
        where: { name: dto.name, NOT: { id } },
      });
      if (dup) throw new BadRequestException('Project name already exists');
    }
    if (dto.code) {
      const dup = await this.prisma.project.findFirst({
        where: { code: dto.code, NOT: { id } },
      });
      if (dup) throw new BadRequestException('Project code already exists');
    }

    const old = await this.prisma.project.findUnique({ where: { id } });
    if (!old) throw new NotFoundException('Project not found');

    await this.prisma.project.update({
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
        managerId: dto.managerId,
        status: dto.status,
        type: dto.type,
        priority: dto.priority,
        budget: dto.budget,
        currency: dto.currency,
        description: dto.description,
        color: dto.color,
        logoUrl: dto.logoUrl,
        modulesIncluded: dto.modulesIncluded,
        departments: dto.departments,
        tags: dto.tags,
        notes: dto.notes,
      },
    });

    await this.audit.log({
      action: 'UPDATE',
      entityType: 'Project',
      entityId: id,
      userId: actor.id,
      oldValue: old,
      newValue: dto,
    });

    return this.findOne(id, actor);
  }

  async setMembers(id: string, dto: ProjectMembersDto, actor: { id: string; role: string }) {
    await this.assertAccess(id, actor);
    await this.prisma.projectMember.deleteMany({ where: { projectId: id } });
    if (dto.userIds.length) {
      await this.prisma.projectMember.createMany({
        data: dto.userIds.map((userId) => ({ projectId: id, userId })),
        skipDuplicates: true,
      });
    }
    return this.findOne(id, actor);
  }

  async remove(id: string, actor: { id: string; role: string }) {
    if (actor.role !== UserRole.SUPER_ADMIN && actor.role !== UserRole.MANAGER) {
      throw new ForbiddenException('Cannot delete project');
    }
    await this.prisma.project.delete({ where: { id } });
    await this.audit.log({
      action: 'DELETE',
      entityType: 'Project',
      entityId: id,
      userId: actor.id,
    });
    return { success: true };
  }

  async recalculateProgress(projectId: string) {
    const tasks = await this.prisma.task.findMany({
      where: { projectId, archived: false },
      select: { status: true },
    });
    const total = tasks.length;
    const completed = tasks.filter((t) =>
      ['COMPLETED', 'CLOSED'].includes(t.status),
    ).length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 1000) / 10;

    let statusUpdate: any = {};
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (project && progress === 100 && project.status !== 'COMPLETED') {
      statusUpdate = { status: 'COMPLETED' };
    } else if (
      project &&
      project.endDate &&
      project.endDate < new Date() &&
      progress < 100 &&
      !['COMPLETED', 'CANCELLED'].includes(project.status)
    ) {
      statusUpdate = { status: 'DELAYED' };
    }

    return this.prisma.project.update({
      where: { id: projectId },
      data: { progress, ...statusUpdate },
    });
  }
}
