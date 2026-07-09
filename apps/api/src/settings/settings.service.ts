import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrganizationSettings(organizationId: string) {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) throw new NotFoundException('Organization not found.');
    return { id: org.id, name: org.name, logoUrl: org.logoUrl, settings: org.settings };
  }

  async updateOrganizationSettings(organizationId: string, patch: Record<string, unknown>) {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) throw new NotFoundException('Organization not found.');
    const merged = { ...(org.settings as Record<string, unknown>), ...patch };
    return this.prisma.organization.update({
      where: { id: organizationId },
      data: { settings: merged as Prisma.InputJsonValue },
    });
  }

  async listApiKeys(organizationId: string) {
    return this.prisma.apiKey.findMany({ where: { organizationId, revokedAt: null }, orderBy: { createdAt: 'desc' } });
  }

  async createApiKey(organizationId: string, name: string) {
    const rawKey = `tf_${Buffer.from(`${organizationId}:${Date.now()}:${Math.random()}`).toString('base64url')}`;
    const bcrypt = await import('bcryptjs');
    const keyHash = await bcrypt.hash(rawKey, 10);
    await this.prisma.apiKey.create({ data: { organizationId, name, keyHash } });
    return { rawKey };
  }

  async revokeApiKey(id: string) {
    return this.prisma.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
  }
}
