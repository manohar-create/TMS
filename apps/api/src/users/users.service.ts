import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { InviteUserDto, UpdateUserDto } from './dto/create-user.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(organizationId: string) {
    return this.prisma.user.findMany({
      where: { organizationId },
      include: { department: true, reportingManager: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findById(organizationId: string, id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, organizationId },
      include: { department: true },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async invite(organizationId: string, invitedById: string, dto: InviteUserDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new BadRequestException('A user with this email already exists.');
    }

    const token = randomBytes(24).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await this.prisma.invitation.create({
      data: {
        organizationId,
        email: dto.email,
        role: dto.role,
        departmentId: dto.departmentId,
        invitedById,
        token,
        expiresAt,
      },
    });

    // In production this would send an email via Microsoft Graph / SMTP.
    // For this MVP we surface the invite link via the API response + an in-app notification to admins.
    return {
      invitation,
      acceptUrl: `/accept-invitation?token=${token}`,
    };
  }

  async listInvitations(organizationId: string) {
    return this.prisma.invitation.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: { invitedBy: { select: { id: true, name: true } } },
    });
  }

  async revokeInvitation(organizationId: string, id: string) {
    const invitation = await this.prisma.invitation.findFirst({ where: { id, organizationId } });
    if (!invitation) throw new NotFoundException('Invitation not found.');
    return this.prisma.invitation.update({ where: { id }, data: { status: 'REVOKED' } });
  }

  async update(organizationId: string, id: string, dto: UpdateUserDto) {
    await this.findById(organizationId, id);
    return this.prisma.user.update({
      where: { id },
      data: dto,
    });
  }

  async remove(organizationId: string, id: string) {
    await this.findById(organizationId, id);
    return this.prisma.user.update({ where: { id }, data: { status: 'DISABLED' } });
  }
}
