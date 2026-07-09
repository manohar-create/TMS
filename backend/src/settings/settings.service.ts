import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getUserSettings(userId: string) {
    let settings = await this.prisma.userSettings.findUnique({ where: { userId } });
    if (!settings) {
      settings = await this.prisma.userSettings.create({ data: { userId } });
    }
    return settings;
  }

  async updateUserSettings(userId: string, data: any) {
    return this.prisma.userSettings.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  }

  async getTaskTemplates() {
    return this.prisma.taskTemplate.findMany({ orderBy: { name: 'asc' } });
  }

  async createTaskTemplate(data: { name: string; description?: string; projectType?: string; tasks: string[] }) {
    return this.prisma.taskTemplate.create({ data: { ...data, tasks: data.tasks } });
  }

  async getHolidays(country?: string) {
    return this.prisma.holiday.findMany({
      where: country ? { country } : undefined,
      orderBy: { date: 'asc' },
    });
  }

  async getBusinessRules() {
    return this.prisma.businessRule.findMany({ where: { isActive: true } });
  }

  async getAutomationRules() {
    return this.prisma.automationRule.findMany({ where: { isActive: true } });
  }

  async getApiKeys(userId: string) {
    return this.prisma.apiKey.findMany({
      where: { userId },
      select: { id: true, name: true, expiresAt: true, lastUsed: true, createdAt: true },
    });
  }
}
