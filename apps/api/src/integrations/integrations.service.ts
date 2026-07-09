import { Injectable, NotFoundException } from '@nestjs/common';
import { SuggestionSource } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from '../tasks/tasks.service';

// Keywords that trigger a task suggestion (per spec: emails + Teams messages)
const EMAIL_KEYWORDS = ['task', 'issue', 'action item', 'follow up', 'follow-up', 'deadline'];
const TEAMS_KEYWORDS = ['please do', 'can you', 'action', 'need by', 'follow up', 'deadline'];

// naive "AI" extraction of a possible new client / module mention
// capture capitalized name sequences only, so trailing prose ("with module …") is not swallowed
const CLIENT_RE = /[Nn]ew [Cc]lient[:\s]+([A-Z][\w&]*(?: [A-Z][\w&]*)*)/;
const MODULE_RE = /[Mm]odule[:\s]+([A-Z][\w&]*(?: [A-Z][\w&]*)*)/;
const DUE_RE = /(?:need by|due by|deadline[:\s]+|by )(\w+day|\d{4}-\d{2}-\d{2})/i;

@Injectable()
export class IntegrationsService {
  constructor(
    private prisma: PrismaService,
    private tasks: TasksService,
    private notifications: NotificationsService,
  ) {}

  listSuggestions(status?: string) {
    return this.prisma.taskSuggestion.findMany({
      where: status ? { status: status as any } : {},
      orderBy: { receivedAt: 'desc' },
      take: 100,
    });
  }

  /**
   * Ingestion endpoint. In production this is invoked by Microsoft Graph webhooks
   * (Outlook mail / Teams messages). It scans the content for actionable keywords
   * and creates a suggestion the user can accept or ignore with one click.
   */
  async ingestMessage(dto: {
    source: SuggestionSource | 'EMAIL' | 'TEAMS';
    subject: string;
    body?: string;
    sender?: string;
    recipients?: string[];
    sourceRef?: any;
  }) {
    const text = `${dto.subject} ${dto.body ?? ''}`.toLowerCase();
    const keywords = (dto.source === 'TEAMS' ? TEAMS_KEYWORDS : EMAIL_KEYWORDS).filter((k) =>
      text.includes(k),
    );
    if (keywords.length === 0) {
      return { suggested: false, reason: 'No actionable keywords detected' };
    }

    const clientMatch = `${dto.subject} ${dto.body ?? ''}`.match(CLIENT_RE);
    const moduleMatch = `${dto.subject} ${dto.body ?? ''}`.match(MODULE_RE);

    // flag genuinely-new clients so the UI can show "new client — add or ignore"
    let detectedClient: string | null = null;
    if (clientMatch) {
      const candidate = clientMatch[1].trim();
      const known = await this.prisma.project.findFirst({
        where: { client: { equals: candidate, mode: 'insensitive' } },
      });
      if (!known) detectedClient = candidate;
    }

    const suggestion = await this.prisma.taskSuggestion.create({
      data: {
        source: dto.source as SuggestionSource,
        subject: dto.subject,
        body: dto.body,
        sender: dto.sender,
        recipients: dto.recipients ?? [],
        detectedKeywords: keywords,
        detectedClient,
        detectedModule: moduleMatch ? moduleMatch[1].trim() : null,
        sourceRef: dto.sourceRef,
      },
    });

    // alert managers & admins that a suggestion is waiting
    const managers = await this.prisma.user.findMany({
      where: { role: { in: ['SUPER_ADMIN', 'MANAGER'] }, status: 'ACTIVE' },
      select: { id: true },
    });
    await this.notifications.notifyMany(
      managers.map((m) => m.id),
      {
        type: 'SYSTEM',
        title: `New task suggestion from ${dto.source === 'TEAMS' ? 'Microsoft Teams' : 'Outlook'}`,
        body: dto.subject,
        link: '/inbox',
      },
    );
    return { suggested: true, suggestion };
  }

  /** One click: suggestion → task, linked back to the source conversation. */
  async acceptSuggestion(user: AuthUser, id: string, overrides: any = {}) {
    const suggestion = await this.prisma.taskSuggestion.findUnique({ where: { id } });
    if (!suggestion) throw new NotFoundException('Suggestion not found');

    const dueMatch = `${suggestion.subject} ${suggestion.body ?? ''}`.match(DUE_RE);
    const task = await this.tasks.create(user, {
      title: overrides.title ?? suggestion.subject,
      description:
        overrides.description ??
        [
          suggestion.body,
          '',
          `— Captured from ${suggestion.source === 'TEAMS' ? 'Microsoft Teams' : 'Outlook email'}`,
          suggestion.sender ? `From: ${suggestion.sender}` : null,
        ]
          .filter((line) => line !== null)
          .join('\n'),
      projectId: overrides.projectId,
      entityId: overrides.entityId,
      assigneeId: overrides.assigneeId,
      priority: overrides.priority ?? 'MEDIUM',
      dueDate: overrides.dueDate ?? (dueMatch && /\d{4}-\d{2}-\d{2}/.test(dueMatch[1]) ? dueMatch[1] : undefined),
      source: suggestion.source === 'TEAMS' ? 'TEAMS' : 'EMAIL',
      sourceRef: suggestion.sourceRef ?? {
        source: suggestion.source,
        sender: suggestion.sender,
        receivedAt: suggestion.receivedAt,
      },
      module: overrides.module ?? suggestion.detectedModule ?? undefined,
    });

    await this.prisma.taskSuggestion.update({
      where: { id },
      data: { status: 'ACCEPTED', createdTaskId: task.id },
    });
    return task;
  }

  async ignoreSuggestion(id: string) {
    await this.prisma.taskSuggestion.update({ where: { id }, data: { status: 'IGNORED' } });
    return { ok: true };
  }
}
