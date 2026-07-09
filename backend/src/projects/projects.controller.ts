import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto, ProjectPermissionDto } from './dto/project.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'List projects' })
  findAll(
    @User('id') userId: string,
    @User('role') role: UserRole,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('country') country?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.projectsService.findAll({ status, search, country, userId, role, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get project details' })
  findOne(@Param('id') id: string, @User('id') userId: string, @User('role') role: UserRole) {
    return this.projectsService.findOne(id, userId, role);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Create project' })
  create(@Body() dto: CreateProjectDto, @User('id') creatorId: string) {
    return this.projectsService.create(dto, creatorId);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Update project' })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto, @User('id') actorId: string) {
    return this.projectsService.update(id, dto, actorId);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Archive project' })
  remove(@Param('id') id: string, @User('id') actorId: string, @User('role') role: UserRole) {
    return this.projectsService.remove(id, actorId, role);
  }

  @Post(':id/permissions')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Set project permission' })
  setPermission(@Param('id') projectId: string, @Body() dto: ProjectPermissionDto) {
    return this.projectsService.setPermission(projectId, dto);
  }
}
