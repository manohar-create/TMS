import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateUserDto, InviteUserDto, UpdateUserDto } from './dto';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        employeeId: true,
        department: true,
        designation: true,
        country: true,
        timezone: true,
        profilePicture: true,
        reportingManagerId: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        employeeId: true,
        department: true,
        designation: true,
        country: true,
        timezone: true,
        profilePicture: true,
        reportingManagerId: true,
        reportingManager: { select: { id: true, name: true, email: true } },
        createdAt: true,
        lastLoginAt: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(dto: CreateUserDto, actorId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) throw new BadRequestException('Email already exists');

    if (dto.employeeId) {
      const emp = await this.prisma.user.findUnique({ where: { employeeId: dto.employeeId } });
      if (emp) throw new BadRequestException('Employee ID already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password || 'Welcome@123', 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        name: dto.name,
        role: dto.role || 'EMPLOYEE',
        employeeId: dto.employeeId,
        department: dto.department,
        designation: dto.designation,
        country: dto.country,
        timezone: dto.timezone || 'UTC',
        reportingManagerId: dto.reportingManagerId,
        passwordHash,
        status: 'ACTIVE',
      },
    });

    await this.audit.log({
      action: 'CREATE',
      entityType: 'User',
      entityId: user.id,
      userId: actorId,
      newValue: { email: user.email, role: user.role },
    });

    return this.findOne(user.id);
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    const existing = await this.findOne(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        name: dto.name,
        role: dto.role,
        employeeId: dto.employeeId,
        department: dto.department,
        designation: dto.designation,
        country: dto.country,
        timezone: dto.timezone,
        reportingManagerId: dto.reportingManagerId,
        profilePicture: dto.profilePicture,
        status: dto.status as any,
      },
    });

    await this.audit.log({
      action: 'UPDATE',
      entityType: 'User',
      entityId: id,
      userId: actorId,
      oldValue: existing,
      newValue: user,
    });

    return this.findOne(id);
  }

  async invite(dto: InviteUserDto, actorId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing && existing.status === 'ACTIVE') {
      throw new BadRequestException('User already exists');
    }

    const token = randomUUID();
    const invite = await this.prisma.invitation.create({
      data: {
        email: dto.email.toLowerCase(),
        role: dto.role,
        token,
        invitedById: actorId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await this.prisma.user.upsert({
      where: { email: dto.email.toLowerCase() },
      update: { role: dto.role, status: 'INVITED' },
      create: {
        email: dto.email.toLowerCase(),
        name: dto.email.split('@')[0],
        role: dto.role,
        status: 'INVITED',
      },
    });

    await this.audit.log({
      action: 'INVITE',
      entityType: 'Invitation',
      entityId: invite.id,
      userId: actorId,
      newValue: { email: dto.email, role: dto.role },
    });

    return {
      invitation: invite,
      inviteUrl: `/accept-invite?token=${token}`,
      message: 'Invitation created. In production this would be emailed via Microsoft Graph.',
    };
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id);
    await this.prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
    await this.audit.log({
      action: 'DELETE',
      entityType: 'User',
      entityId: id,
      userId: actorId,
    });
    return { success: true };
  }
}
