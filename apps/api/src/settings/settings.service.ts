import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { createHash, randomBytes } from 'crypto';
import { AuthUser } from '../auth/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  // ─────────── App settings (working hours, business rules, etc.) ───────────

  async getAll() {
    const settings = await this.prisma.appSetting.findMany();
    return Object.fromEntries(settings.map((s) => [s.key, s.value]));
  }

  async set(user: AuthUser, key: string, value: unknown) {
    const setting = await this.prisma.appSetting.upsert({
      where: { key },
      update: { value: value as Prisma.InputJsonValue },
      create: { key, value: value as Prisma.InputJsonValue },
    });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'AppSetting', entityId: key, newValue: { value },
    });
    return setting;
  }

  // ─────────── Task templates ───────────

  listTemplates() {
    return this.prisma.taskTemplate.findMany({
      include: { items: { orderBy: { order: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  }

  async saveTemplate(user: AuthUser, dto: any) {
    const items = (dto.items ?? []).map((item: any, i: number) => ({
      title: item.title,
      description: item.description,
      order: i,
      offsetDays: item.offsetDays ?? i * 5,
      durationDays: item.durationDays ?? 5,
      priority: item.priority ?? 'MEDIUM',
      estimatedHours: item.estimatedHours,
    }));

    if (dto.isDefault) {
      await this.prisma.taskTemplate.updateMany({ data: { isDefault: false } });
    }

    let template;
    if (dto.id) {
      await this.prisma.taskTemplateItem.deleteMany({ where: { templateId: dto.id } });
      template = await this.prisma.taskTemplate.update({
        where: { id: dto.id },
        data: {
          name: dto.name,
          description: dto.description,
          isDefault: dto.isDefault ?? false,
          items: { create: items },
        },
        include: { items: { orderBy: { order: 'asc' } } },
      });
    } else {
      template = await this.prisma.taskTemplate.create({
        data: {
          name: dto.name,
          description: dto.description,
          isDefault: dto.isDefault ?? false,
          items: { create: items },
        },
        include: { items: { orderBy: { order: 'asc' } } },
      });
    }
    await this.audit.log({
      userId: user.id, action: dto.id ? 'UPDATE' : 'CREATE', entityType: 'TaskTemplate',
      entityId: template.id, entityName: template.name,
    });
    return template;
  }

  async deleteTemplate(user: AuthUser, id: string) {
    await this.prisma.taskTemplate.delete({ where: { id } });
    await this.audit.log({ userId: user.id, action: 'DELETE', entityType: 'TaskTemplate', entityId: id });
    return { ok: true };
  }

  // ─────────── Holidays ───────────

  listHolidays() {
    return this.prisma.holiday.findMany({ orderBy: { date: 'asc' } });
  }

  addHoliday(dto: { name: string; date: string; country?: string }) {
    return this.prisma.holiday.create({
      data: { name: dto.name, date: new Date(dto.date), country: dto.country },
    });
  }

  async removeHoliday(id: string) {
    await this.prisma.holiday.delete({ where: { id } });
    return { ok: true };
  }

  // ─────────── Integrations ───────────

  listIntegrations() {
    return this.prisma.integrationConfig.findMany();
  }

  async upsertIntegration(user: AuthUser, provider: string, dto: { enabled: boolean; config?: any }) {
    const integration = await this.prisma.integrationConfig.upsert({
      where: { provider },
      update: { enabled: dto.enabled, config: dto.config ?? undefined },
      create: { provider, enabled: dto.enabled, config: dto.config ?? undefined },
    });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entityType: 'Integration',
      entityId: provider, newValue: { enabled: dto.enabled },
    });
    return integration;
  }

  // ─────────── API keys ───────────

  async listApiKeys(userId: string) {
    return this.prisma.apiKey.findMany({
      where: { userId },
      select: { id: true, name: true, prefix: true, lastUsedAt: true, createdAt: true },
    });
  }

  async createApiKey(user: AuthUser, name: string) {
    const raw = `tf_${randomBytes(24).toString('hex')}`;
    const keyHash = createHash('sha256').update(raw).digest('hex');
    const apiKey = await this.prisma.apiKey.create({
      data: { name, keyHash, prefix: raw.slice(0, 8), userId: user.id },
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'ApiKey', entityId: apiKey.id, entityName: name,
    });
    // raw key is only returned once
    return { id: apiKey.id, name, key: raw, prefix: apiKey.prefix, createdAt: apiKey.createdAt };
  }

  async revokeApiKey(user: AuthUser, id: string) {
    const key = await this.prisma.apiKey.findFirst({ where: { id, userId: user.id } });
    if (!key) throw new NotFoundException('API key not found');
    await this.prisma.apiKey.delete({ where: { id } });
    await this.audit.log({ userId: user.id, action: 'DELETE', entityType: 'ApiKey', entityId: id });
    return { ok: true };
  }
}
