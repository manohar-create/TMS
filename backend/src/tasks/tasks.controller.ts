import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import {
  CreateTaskDto, UpdateTaskDto, CreateCommentDto,
  CreateChecklistItemDto, TimeEntryDto, UpdateTaskStatusDto,
} from './dto/task.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';
import { UserRole, TaskStatus } from '@prisma/client';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List tasks with filters' })
  findAll(
    @User('id') userId: string,
    @User('role') role: UserRole,
    @Query('projectId') projectId?: string,
    @Query('entityId') entityId?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('status') status?: TaskStatus,
    @Query('priority') priority?: string,
    @Query('search') search?: string,
    @Query('view') view?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.tasksService.findAll({
      projectId, entityId, assigneeId, status, priority, search,
      view, userId, role, page, limit,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task details' })
  findOne(@Param('id') id: string, @User('id') userId: string, @User('role') role: UserRole) {
    return this.tasksService.findOne(id, userId, role);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE')
  @ApiOperation({ summary: 'Create task' })
  create(@Body() dto: CreateTaskDto, @User('id') creatorId: string) {
    return this.tasksService.create(dto, creatorId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @User('id') actorId: string) {
    return this.tasksService.update(id, dto, actorId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update task status' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTaskStatusDto,
    @User('id') actorId: string,
  ) {
    return this.tasksService.updateStatus(id, dto.status, actorId);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  @ApiOperation({ summary: 'Archive task' })
  archive(@Param('id') id: string, @User('id') actorId: string) {
    return this.tasksService.archive(id, actorId);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: 'Add comment' })
  addComment(
    @Param('id') taskId: string,
    @Body() dto: CreateCommentDto,
    @User('id') userId: string,
  ) {
    return this.tasksService.addComment(taskId, dto, userId);
  }

  @Post(':id/checklist')
  @ApiOperation({ summary: 'Add checklist item' })
  addChecklist(@Param('id') taskId: string, @Body() dto: CreateChecklistItemDto) {
    return this.tasksService.addChecklistItem(taskId, dto);
  }

  @Patch('checklist/:itemId/toggle')
  @ApiOperation({ summary: 'Toggle checklist item' })
  toggleChecklist(@Param('itemId') itemId: string) {
    return this.tasksService.toggleChecklistItem(itemId);
  }

  @Post(':id/time')
  @ApiOperation({ summary: 'Log time entry' })
  addTime(@Param('id') taskId: string, @Body() dto: TimeEntryDto, @User('id') userId: string) {
    return this.tasksService.addTimeEntry(taskId, dto, userId);
  }
}
