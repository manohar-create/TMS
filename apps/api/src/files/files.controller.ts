import {
  BadRequestException, Body, Controller, Delete, Param, Post,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

// Local disk storage; swap for Azure Blob Storage in production
// (set AZURE_STORAGE_CONNECTION_STRING and replace diskStorage with the Azure SDK).
@Controller('files')
@UseGuards(JwtAuthGuard)
export class FilesController {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { taskId?: string; projectId?: string; entityId?: string },
  ) {
    if (!file) throw new BadRequestException('No file provided');

    // version history: bump version when a file with the same name exists on the same target
    const previous = await this.prisma.attachment.findFirst({
      where: {
        originalName: file.originalname,
        taskId: body.taskId ?? null,
        projectId: body.projectId ?? null,
        entityId: body.entityId ?? null,
      },
      orderBy: { version: 'desc' },
    });

    const attachment = await this.prisma.attachment.create({
      data: {
        fileName: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/files/${file.filename}`,
        version: (previous?.version ?? 0) + 1,
        taskId: body.taskId || null,
        projectId: body.projectId || null,
        entityId: body.entityId || null,
        uploadedById: user.id,
      },
      include: { uploadedBy: { select: { id: true, name: true } } },
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entityType: 'Attachment',
      entityId: attachment.id, entityName: file.originalname,
      newValue: { size: file.size, version: attachment.version },
    });
    return attachment;
  }

  @Delete(':id')
  async remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const attachment = await this.prisma.attachment.findUnique({ where: { id } });
    if (!attachment) throw new BadRequestException('Attachment not found');
    await this.prisma.attachment.delete({ where: { id } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entityType: 'Attachment',
      entityId: id, entityName: attachment.originalName,
    });
    return { ok: true };
  }
}
