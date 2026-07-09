import { Injectable } from '@nestjs/common';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class FilesService {
  private uploadDir = join(process.cwd(), 'uploads');

  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async save(params: {
    file: Express.Multer.File;
    userId: string;
    projectId?: string;
    entityId?: string;
    taskId?: string;
  }) {
    await mkdir(this.uploadDir, { recursive: true });
    const filename = `${randomUUID()}-${params.file.originalname.replace(/\s+/g, '_')}`;
    const path = join(this.uploadDir, filename);
    await writeFile(path, params.file.buffer);

    const existing = await this.prisma.attachment.findFirst({
      where: {
        originalName: params.file.originalname,
        projectId: params.projectId,
        entityId: params.entityId,
        taskId: params.taskId,
      },
      orderBy: { version: 'desc' },
    });

    const attachment = await this.prisma.attachment.create({
      data: {
        filename,
        originalName: params.file.originalname,
        mimeType: params.file.mimetype,
        size: params.file.size,
        url: `/uploads/${filename}`,
        version: existing ? existing.version + 1 : 1,
        projectId: params.projectId,
        entityId: params.entityId,
        taskId: params.taskId,
        uploadedById: params.userId,
      },
    });

    await this.audit.log({
      action: 'UPLOAD',
      entityType: 'Attachment',
      entityId: attachment.id,
      userId: params.userId,
      newValue: { name: attachment.originalName, version: attachment.version },
    });

    return attachment;
  }

  list(filters: { projectId?: string; entityId?: string; taskId?: string }) {
    return this.prisma.attachment.findMany({
      where: {
        projectId: filters.projectId,
        entityId: filters.entityId,
        taskId: filters.taskId,
      },
      orderBy: { createdAt: 'desc' },
      include: { uploadedBy: { select: { id: true, name: true } } },
    });
  }
}
