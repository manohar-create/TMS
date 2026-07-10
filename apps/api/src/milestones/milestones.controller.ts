import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsDateString, IsOptional, IsString } from 'class-validator';
import { UserRole } from '@taskflow/database';
import { MilestonesService } from './milestones.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

class MilestoneDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

@Controller('projects/:projectId/milestones')
@UseGuards(RolesGuard)
export class MilestonesController {
  constructor(private readonly milestonesService: MilestonesService) {}

  @Get()
  list(@Param('projectId') projectId: string) {
    return this.milestonesService.list(projectId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@Param('projectId') projectId: string, @Body() dto: MilestoneDto) {
    return this.milestonesService.create(projectId, dto);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  update(@Param('id') id: string, @Body() dto: Partial<MilestoneDto> & { status?: string }) {
    return this.milestonesService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  remove(@Param('id') id: string) {
    return this.milestonesService.remove(id);
  }
}
