import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto, ProjectPermissionDto } from './dto/project.dto';
import { AuditService } from '../audit/audit.service';
import { UserRole } from '@prisma/client';

const DEFAULT_IMPLEMENTATION_TASKS = [
  'Kickoff Meeting',
  'Requirement Gathering',
  'Configuration',
  'Testing',
  'Training',
  'Go Live',
  'Hypercare',
  'Closure',
];

@Injectable()
export class ProjectsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll(filters: {
    status?: string;
    search?: string;
    country?: string;
    userId?: string;
    role?: UserRole;
    page?: number;
    limit?: number;
  }) {
    const { status, search, country, userId, role, page = 1, limit = 20 } = filters;
    const where: any = { isArchived: false };

    if (status) where.status = status;
    if (country) where.country = country;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role === 'EMPLOYEE' || role === 'TEAM_LEAD') {
      where.members = { some: { userId } };
    }

    const [data, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          manager: { select: { id: true, name: true, email: true } },
          _count: { select: { tasks: true, members: true, entities: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.project.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string, userId?: string, role?: UserRole) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        members: { include: { user: { select: { id: true, name: true, email: true, department: true } } } },
        permissions: true,
        entities: { include: { _count: { select: { tasks: true } } } },
        attachments: true,
        _count: { select: { tasks: true } },
      },
    });
    if (!project) throw new NotFoundException('Project not found');

    if (role === 'EMPLOYEE' && userId) {
      const isMember = project.members.some((m) => m.userId === userId);
      if (!isMember) throw new ForbiddenException('You do not have access to this project');
    }

    const progress = await this.calculateProgress(id);
    return { ...project, progress };
  }

  async create(dto: CreateProjectDto, creatorId: string) {
    const [nameExists, codeExists] = await Promise.all([
      this.prisma.project.findUnique({ where: { name: dto.name } }),
      this.prisma.project.findUnique({ where: { code: dto.code } }),
    ]);
    if (nameExists) throw new ConflictException('Project name already exists');
    if (codeExists) throw new ConflictException('Project code already exists');

    const { employeeIds, generateDefaultTasks, startDate, endDate, budget, ...rest } = dto;

    const project = await this.prisma.project.create({
      data: {
        ...rest,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        budget: budget !== undefined ? budget : undefined,
        managerId: dto.managerId || creatorId,
        members: employeeIds?.length
          ? { create: employeeIds.map((userId) => ({ userId })) }
          : { create: [{ userId: creatorId }] },
      },
      include: { manager: { select: { id: true, name: true } } },
    });

    if (generateDefaultTasks !== false) {
      await this.generateDefaultTasks(project.id, creatorId);
    }

    await this.audit.log({
      userId: creatorId,
      action: 'CREATE',
      entityType: 'Project',
      entityId: project.id,
      newValue: project,
    });

    return project;
  }

  async update(id: string, dto: UpdateProjectDto, actorId: string) {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Project not found');

    if (dto.name && dto.name !== existing.name) {
      const nameExists = await this.prisma.project.findUnique({ where: { name: dto.name } });
      if (nameExists) throw new ConflictException('Project name already exists');
    }
    if (dto.code && dto.code !== existing.code) {
      const codeExists = await this.prisma.project.findUnique({ where: { code: dto.code } });
      if (codeExists) throw new ConflictException('Project code already exists');
    }

    const { employeeIds, generateDefaultTasks, startDate, endDate, budget, ...rest } = dto;
    const project = await this.prisma.project.update({
      where: { id },
      data: {
        ...rest,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        budget: budget !== undefined ? budget : undefined,
      },
    });

    if (employeeIds) {
      await this.prisma.projectMember.deleteMany({ where: { projectId: id } });
      await this.prisma.projectMember.createMany({
        data: employeeIds.map((userId) => ({ projectId: id, userId })),
      });
    }

    await this.recalculateProgress(id);
    await this.audit.log({
      userId: actorId,
      action: 'UPDATE',
      entityType: 'Project',
      entityId: id,
      oldValue: existing,
      newValue: project,
    });

    return project;
  }

  async remove(id: string, actorId: string, role: UserRole) {
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      throw new ForbiddenException('Insufficient permissions');
    }
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');

    await this.prisma.project.update({ where: { id }, data: { isArchived: true } });
    await this.audit.log({
      userId: actorId,
      action: 'DELETE',
      entityType: 'Project',
      entityId: id,
      oldValue: project,
    });
    return { message: 'Project archived' };
  }

  async setPermission(projectId: string, dto: ProjectPermissionDto) {
    return this.prisma.projectPermission.upsert({
      where: {
        projectId_userId_action: {
          projectId,
          userId: dto.userId,
          action: dto.action,
        },
      },
      create: { projectId, ...dto },
      update: { granted: dto.granted },
    });
  }

  async calculateProgress(projectId: string): Promise<number> {
    const tasks = await this.prisma.task.findMany({
      where: { projectId, isArchived: false },
      select: { status: true },
    });
    if (!tasks.length) return 0;
    const completed = tasks.filter((t) =>
      ['COMPLETED', 'CLOSED'].includes(t.status),
    ).length;
    return Math.round((completed / tasks.length) * 100);
  }

  async recalculateProgress(projectId: string) {
    const progress = await this.calculateProgress(projectId);
    await this.prisma.project.update({ where: { id: projectId }, data: { progress } });
    return progress;
  }

  private async generateDefaultTasks(projectId: string, creatorId: string) {
    const template = await this.prisma.taskTemplate.findFirst({ where: { isDefault: true } });
    const taskTitles = template
      ? (template.tasks as string[])
      : DEFAULT_IMPLEMENTATION_TASKS;

    await this.prisma.task.createMany({
      data: taskTitles.map((title, index) => ({
        title,
        projectId,
        createdById: creatorId,
        source: 'PROJECT' as const,
        status: index === 0 ? 'OPEN' : 'NEW',
        position: index,
      })),
    });
  }
}
