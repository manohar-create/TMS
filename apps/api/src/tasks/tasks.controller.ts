import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { TaskFilters, TasksService } from './tasks.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: TaskFilters) {
    return this.tasks.list(user, query);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.tasks.get(user, id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.tasks.create(user, dto);
  }

  @Post('import')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  importRows(
    @CurrentUser() user: AuthUser,
    @Body() body: { rows: any[]; projectId?: string },
  ) {
    return this.tasks.importRows(user, body.rows ?? [], body.projectId);
  }

  @Patch(':id')
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) {
    return this.tasks.update(user, id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.tasks.remove(user, id);
  }

  // Comments
  @Post(':id/comments')
  addComment(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: { body: string; mentions?: string[] },
  ) {
    return this.tasks.addComment(user, id, dto);
  }

  @Post('comments/:commentId/react')
  react(
    @CurrentUser() user: AuthUser,
    @Param('commentId') commentId: string,
    @Body() body: { emoji: string },
  ) {
    return this.tasks.reactToComment(user, commentId, body.emoji);
  }

  // Checklist
  @Post(':id/checklist')
  addChecklistItem(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { title: string },
  ) {
    return this.tasks.addChecklistItem(user, id, body.title);
  }

  @Patch('checklist/:itemId')
  toggleChecklistItem(
    @CurrentUser() user: AuthUser,
    @Param('itemId') itemId: string,
    @Body() body: { done: boolean },
  ) {
    return this.tasks.toggleChecklistItem(user, itemId, body.done);
  }

  @Delete('checklist/:itemId')
  removeChecklistItem(@CurrentUser() user: AuthUser, @Param('itemId') itemId: string) {
    return this.tasks.removeChecklistItem(user, itemId);
  }

  // Time tracking
  @Post(':id/time-logs')
  logTime(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { hours: number; note?: string; startedAt?: string },
  ) {
    return this.tasks.logTime(user, id, body);
  }

  // Approvals
  @Post(':id/approve')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  approve(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { approved: boolean; note?: string },
  ) {
    return this.tasks.approve(user, id, body.approved, body.note);
  }

  // Dependencies
  @Post(':id/dependencies')
  addDependency(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { blockerId: string },
  ) {
    return this.tasks.addDependency(user, id, body.blockerId);
  }

  @Delete('dependencies/:dependencyId')
  removeDependency(@CurrentUser() user: AuthUser, @Param('dependencyId') dependencyId: string) {
    return this.tasks.removeDependency(user, dependencyId);
  }
}
