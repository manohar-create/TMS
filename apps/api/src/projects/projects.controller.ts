import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { CurrentUser, Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { CreateProjectDto, ProjectMembersDto, UpdateProjectDto } from './dto';
import { ProjectsService } from './projects.service';

@ApiTags('projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private projects: ProjectsService) {}

  @Get()
  findAll(@CurrentUser() user: { id: string; role: string }) {
    return this.projects.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: { id: string; role: string }) {
    return this.projects.findOne(id, user);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(
    @Body() dto: CreateProjectDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.projects.create(dto, user);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.projects.update(id, dto, user);
  }

  @Post(':id/members')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  setMembers(
    @Param('id') id: string,
    @Body() dto: ProjectMembersDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.projects.setMembers(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string; role: string }) {
    return this.projects.remove(id, user);
  }
}
