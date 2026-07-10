import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@taskflow/database';
import { UsersService } from './users.service';
import { InviteUserDto, UpdateUserDto } from './dto/create-user.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

@Controller('users')
@UseGuards(RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.list(user.organizationId);
  }

  @Get('invitations')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  listInvitations(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.listInvitations(user.organizationId);
  }

  @Post('invite')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  invite(@CurrentUser() user: AuthenticatedUser, @Body() dto: InviteUserDto) {
    return this.usersService.invite(user.organizationId, user.id, dto);
  }

  @Delete('invitations/:id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  revokeInvitation(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.usersService.revokeInvitation(user.organizationId, id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.usersService.findById(user.organizationId, id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(user.organizationId, id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.usersService.remove(user.organizationId, id);
  }
}
