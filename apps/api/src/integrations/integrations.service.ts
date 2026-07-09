import { Injectable } from '@nestjs/common';
import { TaskPriority, TaskSource } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from '../tasks/tasks.service';

const EMAIL_KEYWORDS = ['task', 'issue', 'action item', 'follow up', 'deadline', 'please', 'need by'];
const TEAMS_KEYWORDS = ['please do', 'can you', 'action', 'need by', 'follow up', 'deadline'];

@Injectable()
export class IntegrationsService {
  constructor(
    private prisma: PrismaService,
    private tasks: TasksService,
  ) {}

  async status() {
    const configs = await this.prisma.integrationConfig.findMany();
    return {
      outlook: configs.find((c) => c.provider === 'outlook') || { enabled: false, provider: 'outlook' },
      teams: configs.find((c) => c.provider === 'teams') || { enabled: false, provider: 'teams' },
      azureAd: {
        configured: !!(process.env.AZURE_AD_CLIENT_ID && process.env.AZURE_AD_TENANT_ID),
      },
      note: 'Connect Microsoft Graph credentials via environment variables to enable live sync.',
    };
  }

  async connect(provider: 'outlook' | 'teams') {
    return this.prisma.integrationConfig.upsert({
      where: { provider },
      update: { enabled: true, metadata: { connectedAt: new Date().toISOString(), mode: 'demo' } },
      create: {
        provider,
        enabled: true,
        metadata: { connectedAt: new Date().toISOString(), mode: 'demo' },
      },
    });
  }

  async disconnect(provider: string) {
    return this.prisma.integrationConfig.upsert({
      where: { provider },
      update: { enabled: false, accessToken: null, refreshToken: null },
      create: { provider, enabled: false },
    });
  }

  async ingestEmail(payload: {
    subject: string;
    body?: string;
    sender?: string;
    recipients?: string[];
    receivedAt?: string;
  }) {
    const text = `${payload.subject} ${payload.body || ''}`.toLowerCase();
    const matched = EMAIL_KEYWORDS.filter((k) => text.includes(k));

    const clientMatch = text.match(/new client[:\s]+([a-z0-9 &\-]+)/i);
    const moduleMatch = text.match(/module[:\s]+([a-z0-9 &\-]+)/i);

    const suggestion = await this.prisma.emailSuggestion.create({
      data: {
        subject: payload.subject,
        body: payload.body,
        sender: payload.sender,
        recipients: payload.recipients || [],
        receivedAt: payload.receivedAt ? new Date(payload.receivedAt) : new Date(),
        status: matched.length ? 'PENDING' : 'IGNORED',
        suggestedTitle: payload.subject,
        suggestedType: matched.includes('issue') ? 'ISSUE' : 'TASK',
        metadata: {
          matchedKeywords: matched,
          newClient: clientMatch?.[1]?.trim() || null,
          newModule: moduleMatch?.[1]?.trim() || null,
          lineItems: [
            ...(clientMatch
              ? [{ type: 'NEW_CLIENT', value: clientMatch[1].trim(), action: 'ADD_OR_IGNORE' }]
              : []),
            ...(moduleMatch
              ? [{ type: 'NEW_MODULE', value: moduleMatch[1].trim(), action: 'ADD_OR_IGNORE' }]
              : []),
          ],
        },
      },
    });

    return suggestion;
  }

  async ingestTeamsMessage(payload: {
    message: string;
    sender?: string;
    channel?: string;
    conversationId?: string;
  }) {
    const text = payload.message.toLowerCase();
    const matched = TEAMS_KEYWORDS.filter((k) => text.includes(k));
    return this.prisma.teamsSuggestion.create({
      data: {
        message: payload.message,
        sender: payload.sender,
        channel: payload.channel,
        conversationId: payload.conversationId,
        status: matched.length ? 'PENDING' : 'IGNORED',
        suggestedTitle: payload.message.slice(0, 80),
      },
    });
  }

  listEmailSuggestions() {
    return this.prisma.emailSuggestion.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
  }

  listTeamsSuggestions() {
    return this.prisma.teamsSuggestion.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async acceptEmailSuggestion(
    id: string,
    actor: { id: string; role: string },
    extras?: { projectId?: string; ignoreClient?: boolean; ignoreModule?: boolean },
  ) {
    const suggestion = await this.prisma.emailSuggestion.findUnique({ where: { id } });
    if (!suggestion) return null;

    const task = await this.tasks.create(
      {
        title: suggestion.suggestedTitle || suggestion.subject,
        description: `Created from email\nFrom: ${suggestion.sender}\n\n${suggestion.body || ''}`,
        projectId: extras?.projectId,
        source: TaskSource.EMAIL,
        linkedEmailId: suggestion.id,
        priority: TaskPriority.HIGH,
      },
      actor,
    );

    await this.prisma.emailSuggestion.update({
      where: { id },
      data: {
        status: 'ACCEPTED',
        metadata: {
          ...(suggestion.metadata as object),
          ignoreClient: extras?.ignoreClient,
          ignoreModule: extras?.ignoreModule,
          taskId: task.id,
        },
      },
    });

    return task;
  }

  async ignoreEmailSuggestion(id: string) {
    return this.prisma.emailSuggestion.update({
      where: { id },
      data: { status: 'IGNORED' },
    });
  }

  async acceptTeamsSuggestion(id: string, actor: { id: string; role: string }, projectId?: string) {
    const suggestion = await this.prisma.teamsSuggestion.findUnique({ where: { id } });
    if (!suggestion) return null;

    const task = await this.tasks.create(
      {
        title: suggestion.suggestedTitle || suggestion.message.slice(0, 80),
        description: `Created from Teams\nFrom: ${suggestion.sender}\nChannel: ${suggestion.channel}\n\n${suggestion.message}`,
        projectId,
        source: TaskSource.MICROSOFT_TEAMS,
        linkedTeamsMsgId: suggestion.conversationId || suggestion.id,
        priority: TaskPriority.HIGH,
      },
      actor,
    );

    await this.prisma.teamsSuggestion.update({
      where: { id },
      data: { status: 'ACCEPTED' },
    });

    return task;
  }

  async ignoreTeamsSuggestion(id: string) {
    return this.prisma.teamsSuggestion.update({
      where: { id },
      data: { status: 'IGNORED' },
    });
  }

  async seedDemoSuggestions() {
    await this.ingestEmail({
      subject: 'Action Item: Follow up on SF configuration deadline',
      body: 'Please complete the SuccessFactors configuration. New client: Contoso Asia. Module: Employee Central. Need by Friday.',
      sender: 'pm@contoso.com',
      recipients: ['team@nexus.local'],
    });
    await this.ingestTeamsMessage({
      message: 'Can you please do the UAT sign-off? Need by Friday for go-live.',
      sender: 'Alex Chen',
      channel: 'SAP-Implementation',
      conversationId: 'teams-msg-001',
    });
    return { success: true };
  }
}
