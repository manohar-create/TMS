import {
  Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ProjectsService } from './projects.service';

@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private projects: ProjectsService) {}

  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('country') country?: string,
  ) {
    return this.projects.list(user, { search, status, country });
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.projects.get(user, id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER')
  create(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.projects.create(user, dto);
  }

  @Patch(':id')
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) {
    return this.projects.update(user, id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.projects.remove(user, id);
  }

  @Put(':id/members')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  setMembers(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() body: { members: any[] }) {
    return this.projects.setMembers(user, id, body.members ?? []);
  }

  @Post(':id/milestones')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  addMilestone(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) {
    return this.projects.addMilestone(user, id, dto);
  }

  @Patch('milestones/:milestoneId')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  updateMilestone(@CurrentUser() user: AuthUser, @Param('milestoneId') id: string, @Body() dto: any) {
    return this.projects.updateMilestone(user, id, dto);
  }

  @Delete('milestones/:milestoneId')
  @Roles('SUPER_ADMIN', 'MANAGER')
  removeMilestone(@CurrentUser() user: AuthUser, @Param('milestoneId') id: string) {
    return this.projects.removeMilestone(user, id);
  }
}
