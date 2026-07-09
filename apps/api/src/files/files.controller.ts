import {
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators';
import { JwtAuthGuard } from '../common/guards';
import { FilesService } from './files.service';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
  constructor(private files: FilesService) {}

  @Get()
  list(
    @Query('projectId') projectId?: string,
    @Query('entityId') entityId?: string,
    @Query('taskId') taskId?: string,
  ) {
    return this.files.list({ projectId, entityId, taskId });
  }

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        projectId: { type: 'string' },
        entityId: { type: 'string' },
        taskId: { type: 'string' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Query('projectId') projectId: string,
    @Query('entityId') entityId: string,
    @Query('taskId') taskId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.files.save({ file, userId, projectId, entityId, taskId });
  }
}
