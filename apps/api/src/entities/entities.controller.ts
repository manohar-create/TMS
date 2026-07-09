import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { EntitiesService } from './entities.service';

@Controller('entities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EntitiesController {
  constructor(private entities: EntitiesService) {}

  @Get()
  list(@Query('projectId') projectId?: string, @Query('search') search?: string) {
    return this.entities.list({ projectId, search });
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.entities.get(id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  create(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.entities.create(user, dto);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) {
    return this.entities.update(user, id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.entities.remove(user, id);
  }
}
