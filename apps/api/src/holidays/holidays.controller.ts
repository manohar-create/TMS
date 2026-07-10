import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsDateString, IsOptional, IsString } from 'class-validator';
import { UserRole } from '@taskflow/database';
import { HolidaysService } from './holidays.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

class HolidayDto {
  @IsString()
  name!: string;

  @IsDateString()
  date!: string;

  @IsOptional()
  @IsString()
  country?: string;
}

@Controller('holidays')
@UseGuards(RolesGuard)
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.holidaysService.list(user.organizationId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: HolidayDto) {
    return this.holidaysService.create(user.organizationId, dto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  remove(@Param('id') id: string) {
    return this.holidaysService.remove(id);
  }
}
