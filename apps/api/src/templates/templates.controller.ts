import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import { UserRole } from '@taskflow/database';
import { TemplatesService } from './templates.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

class TemplateDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsArray()
  items!: { title: string; description?: string; offsetDaysFromStart?: number; durationDays?: number; defaultPriority?: string }[];
}

@Controller('task-templates')
@UseGuards(RolesGuard)
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.templatesService.list(user.organizationId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: TemplateDto) {
    return this.templatesService.create(user.organizationId, dto as any);
  }

  @Patch(':id/set-default')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  setDefault(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.templatesService.setDefault(user.organizationId, id);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  remove(@Param('id') id: string) {
    return this.templatesService.remove(id);
  }
}
