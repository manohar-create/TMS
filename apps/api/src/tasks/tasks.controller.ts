import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { CurrentUser, Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import {
  ApprovalDto,
  ChecklistDto,
  CommentDto,
  CreateTaskDto,
  TimeEntryDto,
  UpdateTaskDto,
} from './dto';
import { TasksService } from './tasks.service';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  findAll(
    @CurrentUser() user: { id: string; role: string },
    @Query('view') view?: string,
    @Query('projectId') projectId?: string,
    @Query('status') status?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('teamId') teamId?: string,
    @Query('archived') archived?: string,
  ) {
    return this.tasks.findAll(user, { view, projectId, status, assigneeId, teamId, archived });
  }

  @Get('kanban')
  kanban(
    @CurrentUser() user: { id: string; role: string },
    @Query('projectId') projectId?: string,
  ) {
    return this.tasks.kanban(user, projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: { id: string; role: string }) {
    return this.tasks.findOne(id, user);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD, UserRole.EMPLOYEE)
  create(
    @Body() dto: CreateTaskDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string; role: string }) {
    return this.tasks.remove(id, user);
  }

  @Post(':id/comments')
  addComment(
    @Param('id') id: string,
    @Body() dto: CommentDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.addComment(id, dto, user);
  }

  @Post(':id/checklist')
  addChecklist(
    @Param('id') id: string,
    @Body() dto: ChecklistDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.addChecklist(id, dto, user);
  }

  @Patch(':id/checklist/:itemId')
  toggleChecklist(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.toggleChecklist(id, itemId, user);
  }

  @Post(':id/time')
  addTime(
    @Param('id') id: string,
    @Body() dto: TimeEntryDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.addTimeEntry(id, dto, user);
  }

  @Post(':id/approve')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  approve(
    @Param('id') id: string,
    @Body() dto: ApprovalDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.tasks.approve(id, dto, user);
  }
}
