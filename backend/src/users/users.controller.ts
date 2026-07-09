import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, InviteUserDto } from './dto/user.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'List all users' })
  findAll(
    @Query('role') role?: UserRole,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.findAll({ role, status, search, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Update user' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto, @User('id') actorId: string) {
    return this.usersService.update(id, dto, actorId);
  }

  @Post('invite')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Invite employee by email' })
  invite(@Body() dto: InviteUserDto, @User('id') senderId: string) {
    return this.usersService.invite(dto, senderId);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Deactivate user' })
  remove(@Param('id') id: string, @User('id') actorId: string, @User('role') role: UserRole) {
    return this.usersService.remove(id, actorId, role);
  }
}
