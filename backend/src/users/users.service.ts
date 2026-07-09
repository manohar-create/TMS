import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto, InviteUserDto } from './dto/user.dto';
import { AuditService } from '../audit/audit.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll(filters: { role?: UserRole; status?: string; search?: string; page?: number; limit?: number }) {
    const { role, status, search, page = 1, limit = 20 } = filters;
    const where: any = {};
    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { employeeId: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true, name: true, email: true, employeeId: true,
          department: true, designation: true, country: true,
          role: true, status: true, profilePicture: true,
          reportingManager: { select: { id: true, name: true } },
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, name: true, email: true, employeeId: true,
        department: true, designation: true, country: true, timezone: true,
        role: true, status: true, profilePicture: true,
        reportingManager: { select: { id: true, name: true, email: true } },
        directReports: { select: { id: true, name: true, email: true } },
        teamMemberships: { include: { team: { select: { id: true, name: true } } } },
        createdAt: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('User not found');

    const user = await this.prisma.user.update({ where: { id }, data: dto });
    await this.audit.log({
      userId: actorId,
      action: 'UPDATE',
      entityType: 'User',
      entityId: id,
      oldValue: existing,
      newValue: user,
    });
    return user;
  }

  async invite(dto: InviteUserDto, senderId: string) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('User with this email already exists');

    const pending = await this.prisma.invitation.findFirst({
      where: { email: dto.email, status: 'PENDING' },
    });
    if (pending) throw new ConflictException('Invitation already sent');

    const token = randomBytes(32).toString('hex');
    const invitation = await this.prisma.invitation.create({
      data: {
        email: dto.email,
        token,
        role: dto.role || 'EMPLOYEE',
        senderId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    if (dto.projectIds?.length) {
      // Pre-assign to projects when invitation is accepted (stored in metadata via notification)
      await this.prisma.notification.create({
        data: {
          userId: senderId,
          type: 'INVITATION',
          title: 'Invitation Sent',
          message: `Invitation sent to ${dto.email}`,
          data: { invitationId: invitation.id, projectIds: dto.projectIds },
        },
      });
    }

    return { invitation, inviteLink: `/accept-invitation?token=${token}` };
  }

  async remove(id: string, actorId: string, actorRole: UserRole) {
    if (actorRole !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only Super Admin can delete users');
    }
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    await this.prisma.user.update({ where: { id }, data: { status: 'INACTIVE' } });
    await this.audit.log({
      userId: actorId,
      action: 'DELETE',
      entityType: 'User',
      entityId: id,
      oldValue: user,
    });
    return { message: 'User deactivated' };
  }
}
