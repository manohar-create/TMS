import { Injectable } from '@nestjs/common';
import { DASHBOARD_WIDGETS, ROLE_PERMISSIONS } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async overview() {
    const [templates, holidays, workingHours, automations, integrations, apiKeys] =
      await Promise.all([
        this.prisma.taskTemplate.findMany({ orderBy: { name: 'asc' } }),
        this.prisma.holiday.findMany({ orderBy: { date: 'asc' } }),
        this.prisma.workingHours.findMany({ orderBy: { dayOfWeek: 'asc' } }),
        this.prisma.automationRule.findMany({ orderBy: { name: 'asc' } }),
        this.prisma.integrationConfig.findMany(),
        this.prisma.apiKey.findMany({
          select: { id: true, name: true, prefix: true, createdAt: true, lastUsed: true, expiresAt: true },
        }),
      ]);

    return {
      roles: ROLE_PERMISSIONS,
      widgets: DASHBOARD_WIDGETS,
      templates,
      holidays,
      workingHours,
      automations,
      integrations: integrations.map((i) => ({
        id: i.id,
        provider: i.provider,
        enabled: i.enabled,
        metadata: i.metadata,
        updatedAt: i.updatedAt,
      })),
      apiKeys,
      themes: ['light', 'dark', 'system'],
      languages: ['en', 'es', 'fr', 'de', 'zh', 'ja'],
    };
  }

  async upsertTemplate(data: { name: string; description?: string; tasks: unknown; isDefault?: boolean }) {
    return this.prisma.taskTemplate.upsert({
      where: { name: data.name },
      update: {
        description: data.description,
        tasks: data.tasks as any,
        isDefault: data.isDefault,
      },
      create: {
        name: data.name,
        description: data.description,
        tasks: data.tasks as any,
        isDefault: data.isDefault || false,
      },
    });
  }

  async addHoliday(data: { name: string; date: string; country?: string; recurring?: boolean }) {
    return this.prisma.holiday.create({
      data: {
        name: data.name,
        date: new Date(data.date),
        country: data.country,
        recurring: data.recurring || false,
      },
    });
  }

  async setWorkingHours(
    hours: Array<{ dayOfWeek: number; startTime: string; endTime: string; enabled: boolean }>,
  ) {
    await this.prisma.workingHours.deleteMany();
    await this.prisma.workingHours.createMany({ data: hours });
    return this.prisma.workingHours.findMany({ orderBy: { dayOfWeek: 'asc' } });
  }

  async upsertAutomation(data: {
    id?: string;
    name: string;
    description?: string;
    trigger: string;
    conditions: unknown;
    actions: unknown;
    enabled?: boolean;
  }) {
    if (data.id) {
      return this.prisma.automationRule.update({
        where: { id: data.id },
        data: {
          name: data.name,
          description: data.description,
          trigger: data.trigger,
          conditions: data.conditions as any,
          actions: data.actions as any,
          enabled: data.enabled,
        },
      });
    }
    return this.prisma.automationRule.create({
      data: {
        name: data.name,
        description: data.description,
        trigger: data.trigger,
        conditions: data.conditions as any,
        actions: data.actions as any,
        enabled: data.enabled ?? true,
      },
    });
  }
}
