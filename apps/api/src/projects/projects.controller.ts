import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsArray, IsObject, IsOptional, IsString } from 'class-validator';
import { UserRole } from '@taskflow/database';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

class MemberIdsDto {
  @IsArray()
  memberIds!: string[];
}

class TeamIdsDto {
  @IsArray()
  teamIds!: string[];
}

class PermissionsDto {
  @IsString()
  userId!: string;

  @IsOptional()
  @IsObject()
  permissions?: Record<string, boolean>;
}

@Controller('projects')
@UseGuards(RolesGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.projectsService.list(user);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.projectsService.findById(user, id);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(user, dto);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(user, id, dto);
  }

  @Post(':id/members')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  addMembers(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: MemberIdsDto) {
    return this.projectsService.addMembers(user, id, dto.memberIds);
  }

  @Post(':id/team-access')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  addTeamAccess(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: TeamIdsDto) {
    return this.projectsService.addTeamAccess(user, id, dto.teamIds);
  }

  @Patch(':id/permissions')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  updatePermissions(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: PermissionsDto,
  ) {
    return this.projectsService.updateMemberPermissions(user, id, dto.userId, dto.permissions ?? {});
  }

  @Post(':id/generate-template-tasks')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  generateTemplateTasks(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.projectsService.generateTasksFromDefaultTemplate(id, user);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.projectsService.remove(user, id);
  }
}
