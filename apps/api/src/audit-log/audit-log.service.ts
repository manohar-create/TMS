import { Injectable } from '@nestjs/common';
import { AuditAction } from '@taskflow/database';
import { PrismaService } from '../prisma/prisma.service';

interface RecordAuditParams {
  organizationId: string;
  userId?: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  oldValue?: unknown;
  newValue?: unknown;
  ipAddress?: string;
}

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  async record(params: RecordAuditParams) {
    return this.prisma.auditLog.create({
      data: {
        organizationId: params.organizationId,
        userId: params.userId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        oldValue: params.oldValue as any,
        newValue: params.newValue as any,
        ipAddress: params.ipAddress,
      },
    });
  }

  async list(organizationId: string, filters: { entityType?: string; entityId?: string; take?: number }) {
    return this.prisma.auditLog.findMany({
      where: {
        organizationId,
        entityType: filters.entityType,
        entityId: filters.entityId,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: filters.take ?? 100,
    });
  }
}
