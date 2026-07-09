import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IntegrationType } from '@prisma/client';

@Injectable()
export class IntegrationsService {
  constructor(private prisma: PrismaService) {}

  async getIntegrations() {
    return this.prisma.integration.findMany();
  }

  async connect(type: IntegrationType, config?: any) {
    const existing = await this.prisma.integration.findFirst({ where: { type } });
    if (existing) {
      return this.prisma.integration.update({
        where: { id: existing.id },
        data: { status: 'PENDING', config },
      });
    }
    return this.prisma.integration.create({
      data: { type, status: 'PENDING', config },
    });
  }

  async processEmailSuggestion(data: {
    userId: string;
    subject: string;
    body?: string;
    sender: string;
    recipients?: string[];
    receivedAt: Date;
    attachments?: any;
  }) {
    const keywords = ['task', 'issue', 'action item', 'follow up', 'deadline'];
    const content = `${data.subject} ${data.body || ''}`.toLowerCase();
    const hasKeyword = keywords.some((k) => content.includes(k));
    if (!hasKeyword) return null;

    const lineItems = this.extractLineItems(data.body || '');

    return this.prisma.emailTaskSuggestion.create({
      data: {
        ...data,
        suggestedTitle: data.subject,
        suggestedPriority: content.includes('urgent') ? 'HIGH' : 'MEDIUM',
        lineItems: lineItems.length ? lineItems : undefined,
      },
    });
  }

  async processTeamsMessage(data: {
    userId: string;
    message: string;
    conversationId: string;
    sender: string;
  }) {
    const triggers = ['please do', 'can you', 'action', 'need by', 'follow up', 'deadline'];
    const content = data.message.toLowerCase();
    const hasTrigger = triggers.some((t) => content.includes(t));
    if (!hasTrigger) return null;

    return {
      suggestCreateTask: true,
      suggestedTitle: data.message.substring(0, 100),
      linkedTeamsMsgId: data.conversationId,
      sender: data.sender,
    };
  }

  async getEmailSuggestions(userId: string) {
    return this.prisma.emailTaskSuggestion.findMany({
      where: { userId, status: 'PENDING' },
      orderBy: { receivedAt: 'desc' },
    });
  }

  async acceptEmailSuggestion(id: string, userId: string) {
    const suggestion = await this.prisma.emailTaskSuggestion.findUnique({ where: { id } });
    if (!suggestion) return null;

    const task = await this.prisma.task.create({
      data: {
        title: suggestion.suggestedTitle || suggestion.subject,
        description: suggestion.body || undefined,
        source: 'EMAIL',
        createdById: userId,
        reporterId: userId,
        priority: suggestion.suggestedPriority || 'MEDIUM',
        linkedEmailId: id,
      },
    });

    await this.prisma.emailTaskSuggestion.update({
      where: { id },
      data: { status: 'ACCEPTED', taskId: task.id },
    });

    return task;
  }

  private extractLineItems(body: string) {
    const items: { type: string; value: string }[] = [];
    const clientMatch = body.match(/new client[:\s]+([^\n,]+)/i);
    const moduleMatch = body.match(/module[:\s]+([^\n,]+)/i);
    if (clientMatch) items.push({ type: 'client', value: clientMatch[1].trim() });
    if (moduleMatch) items.push({ type: 'module', value: moduleMatch[1].trim() });
    return items;
  }
}
