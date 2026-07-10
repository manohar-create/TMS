import { BadRequestException, Injectable } from '@nestjs/common';
import { IntegrationProvider, TaskSource } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from '../tasks/tasks.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

const EMAIL_TASK_KEYWORDS = ['task', 'issue', 'action item', 'follow up', 'follow-up', 'deadline'];
const TEAMS_TASK_KEYWORDS = ['please do', 'can you', 'action', 'need by', 'follow up', 'follow-up', 'deadline'];

function containsAny(text: string, keywords: string[]) {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

function detectNewClientMention(text: string): string | null {
  const clientMatch = text.match(
    /new client[^.\n]*?(?:called|named|is)\s+([A-Z][\w&.-]*(?:\s+[A-Z][\w&.-]*)*)/i,
  );
  if (!clientMatch) return null;
  const moduleMatch = text.match(/module[^.\n]*?(?:is|:)\s+([A-Z][\w&.-]*(?:\s+[A-Z][\w&.-]*)*)/i);
  const client = clientMatch[1]?.trim();
  const module = moduleMatch?.[1]?.trim().replace(/\s*[.,;].*$/, '');
  return `New client detected: ${client}${module ? ` / Module: ${module}` : ''}`;
}

@Injectable()
export class IntegrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tasksService: TasksService,
  ) {}

  async list(organizationId: string) {
    const providers: IntegrationProvider[] = [IntegrationProvider.OUTLOOK, IntegrationProvider.TEAMS];
    const configs = await Promise.all(
      providers.map((provider) =>
        this.prisma.integrationConfig.upsert({
          where: { organizationId_provider: { organizationId, provider } },
          update: {},
          create: { organizationId, provider },
        }),
      ),
    );
    return configs;
  }

  async connect(organizationId: string, userId: string, provider: IntegrationProvider) {
    // NOTE: This is an MVP stub. A production build would redirect the user through
    // the Microsoft identity platform OAuth2 consent flow (Graph API scopes:
    // Mail.Read, Chat.Read, ChannelMessage.Read.All) and store refresh tokens securely.
    return this.prisma.integrationConfig.upsert({
      where: { organizationId_provider: { organizationId, provider } },
      update: { status: 'CONNECTED', connectedById: userId, connectedAt: new Date() },
      create: { organizationId, provider, status: 'CONNECTED', connectedById: userId, connectedAt: new Date() },
    });
  }

  async disconnect(organizationId: string, provider: IntegrationProvider) {
    return this.prisma.integrationConfig.update({
      where: { organizationId_provider: { organizationId, provider } },
      data: { status: 'DISCONNECTED', connectedById: null, connectedAt: null },
    });
  }

  async listEmails() {
    return this.prisma.linkedEmail.findMany({ orderBy: { receivedAt: 'desc' }, take: 50 });
  }

  async listTeamsMessages() {
    return this.prisma.linkedTeamsMessage.findMany({ orderBy: { sentAt: 'desc' }, take: 50 });
  }

  async simulateEmail(data: { subject: string; sender: string; bodyPreview: string; recipients?: string[] }) {
    const suggestedTask = containsAny(`${data.subject} ${data.bodyPreview}`, EMAIL_TASK_KEYWORDS);
    const detectedEntity = detectNewClientMention(`${data.subject} ${data.bodyPreview}`);
    return this.prisma.linkedEmail.create({
      data: {
        subject: data.subject,
        sender: data.sender,
        recipients: data.recipients ?? [],
        bodyPreview: data.bodyPreview,
        receivedAt: new Date(),
        suggestedTask,
        detectedEntity,
      },
    });
  }

  async simulateTeamsMessage(data: { channel: string; sender: string; message: string }) {
    const suggestedTask = containsAny(data.message, TEAMS_TASK_KEYWORDS);
    return this.prisma.linkedTeamsMessage.create({
      data: {
        channel: data.channel,
        sender: data.sender,
        message: data.message,
        sentAt: new Date(),
        suggestedTask,
      },
    });
  }

  async convertEmailToTask(user: AuthenticatedUser, emailId: string) {
    const email = await this.prisma.linkedEmail.findUnique({ where: { id: emailId } });
    if (!email) throw new BadRequestException('Linked email not found.');
    const task = await this.tasksService.create(user, {
      title: email.subject,
      description: email.bodyPreview ?? undefined,
      source: TaskSource.EMAIL,
    });
    await this.prisma.linkedEmail.update({ where: { id: emailId }, data: { taskId: task.id } });
    return task;
  }

  async convertTeamsMessageToTask(user: AuthenticatedUser, messageId: string) {
    const message = await this.prisma.linkedTeamsMessage.findUnique({ where: { id: messageId } });
    if (!message) throw new BadRequestException('Linked Teams message not found.');
    const task = await this.tasksService.create(user, {
      title: `${message.message.slice(0, 80)}`,
      description: `From Teams (#${message.channel}) - ${message.sender}: ${message.message}`,
      source: TaskSource.TEAMS,
    });
    await this.prisma.linkedTeamsMessage.update({ where: { id: messageId }, data: { taskId: task.id } });
    return task;
  }

  async dismissEmail(emailId: string) {
    return this.prisma.linkedEmail.update({ where: { id: emailId }, data: { suggestedTask: false } });
  }

  async dismissTeamsMessage(messageId: string) {
    return this.prisma.linkedTeamsMessage.update({ where: { id: messageId }, data: { suggestedTask: false } });
  }
}
