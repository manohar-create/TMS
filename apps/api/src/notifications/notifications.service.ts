import { Injectable } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';

interface NotifyParams {
  userId: string;
  type: NotificationType | keyof typeof NotificationType;
  title: string;
  body?: string;
  link?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private gateway: NotificationsGateway,
  ) {}

  async notify(params: NotifyParams) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type as NotificationType,
        title: params.title,
        body: params.body,
        link: params.link,
      },
    });
    this.gateway.emitToUser(params.userId, 'notification', notification);
    return notification;
  }

  async notifyMany(userIds: string[], params: Omit<NotifyParams, 'userId'>) {
    const unique = [...new Set(userIds)].filter(Boolean);
    await Promise.all(unique.map((userId) => this.notify({ ...params, userId })));
  }

  list(userId: string, unreadOnly = false) {
    return this.prisma.notification.findMany({
      where: { userId, ...(unreadOnly ? { read: false } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markRead(userId: string, id: string) {
    await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
    return { ok: true };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    return { ok: true };
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({ where: { userId, read: false } });
    return { count };
  }
}
