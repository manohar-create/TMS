import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  list(
    @Query('search') search?: string,
    @Query('role') role?: Role,
    @Query('department') department?: string,
  ) {
    return this.users.list({ search, role, department });
  }

  @Get('invitations')
  @Roles('SUPER_ADMIN', 'MANAGER')
  listInvitations() {
    return this.users.listInvitations();
  }

  @Post('invitations')
  @Roles('SUPER_ADMIN', 'MANAGER')
  invite(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.users.invite(user, dto);
  }

  @Delete('invitations/:id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  revokeInvitation(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.users.revokeInvitation(user.id, id);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.users.get(id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER')
  create(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.users.create(user.id, dto);
  }

  @Patch('me/preferences')
  updateMyPreferences(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.users.update(user.id, user.id, {
      dashboardWidgets: dto.dashboardWidgets,
      themePreference: dto.themePreference,
      language: dto.language,
      timezone: dto.timezone,
      name: dto.name,
      avatarUrl: dto.avatarUrl,
    });
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) {
    return this.users.update(user.id, id, dto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.users.remove(user.id, id);
  }
}
