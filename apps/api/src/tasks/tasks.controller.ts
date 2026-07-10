import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import { TaskStatus } from '@taskflow/database';
import { TasksService, TaskListView } from './tasks.service';
import {
  CreateChecklistItemDto,
  CreateCommentDto,
  CreateTaskDto,
  LogTimeDto,
  UpdateChecklistItemDto,
  UpdateTaskDto,
} from './dto/task.dto';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

class WatcherDto {
  @IsString()
  userId!: string;
}

class DependencyDto {
  @IsString()
  dependsOnId!: string;
}

class ApproveDto {
  @IsString()
  decision!: 'approve' | 'reject';
}

@Controller('tasks')
@UseGuards(RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('view') view?: TaskListView,
    @Query('projectId') projectId?: string,
    @Query('entityId') entityId?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('teamId') teamId?: string,
    @Query('status') status?: TaskStatus,
    @Query('priority') priority?: string,
    @Query('search') search?: string,
  ) {
    return this.tasksService.list(user, {
      view,
      projectId,
      entityId,
      assigneeId,
      teamId,
      status,
      priority,
      search,
    });
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.tasksService.findById(user, id);
  }

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(user, dto);
  }

  @Patch(':id')
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(user, id, dto);
  }

  @Post(':id/approval')
  approve(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: ApproveDto) {
    return this.tasksService.approve(user, id, dto.decision === 'approve');
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.tasksService.remove(user, id);
  }

  @Post(':id/comments')
  addComment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.tasksService.addComment(user, id, dto);
  }

  @Post(':id/checklist')
  addChecklistItem(@Param('id') id: string, @Body() dto: CreateChecklistItemDto) {
    return this.tasksService.addChecklistItem(id, dto);
  }

  @Patch(':id/checklist/:itemId')
  updateChecklistItem(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateChecklistItemDto,
  ) {
    return this.tasksService.updateChecklistItem(id, itemId, dto);
  }

  @Delete(':id/checklist/:itemId')
  removeChecklistItem(@Param('id') id: string, @Param('itemId') itemId: string) {
    return this.tasksService.removeChecklistItem(id, itemId);
  }

  @Post(':id/watchers')
  addWatcher(@Param('id') id: string, @Body() dto: WatcherDto) {
    return this.tasksService.addWatcher(id, dto.userId);
  }

  @Delete(':id/watchers/:userId')
  removeWatcher(@Param('id') id: string, @Param('userId') userId: string) {
    return this.tasksService.removeWatcher(id, userId);
  }

  @Post(':id/dependencies')
  addDependency(@Param('id') id: string, @Body() dto: DependencyDto) {
    return this.tasksService.addDependency(id, dto.dependsOnId);
  }

  @Delete(':id/dependencies/:dependsOnId')
  removeDependency(@Param('id') id: string, @Param('dependsOnId') dependsOnId: string) {
    return this.tasksService.removeDependency(id, dependsOnId);
  }

  @Post(':id/time-logs')
  logTime(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: LogTimeDto) {
    return this.tasksService.logTime(user, id, dto);
  }
}
