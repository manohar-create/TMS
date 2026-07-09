import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { SettingsService } from './settings.service';

@ApiTags('settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private settings: SettingsService) {}

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  overview() {
    return this.settings.overview();
  }

  @Post('templates')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  template(@Body() body: any) {
    return this.settings.upsertTemplate(body);
  }

  @Post('holidays')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  holiday(@Body() body: any) {
    return this.settings.addHoliday(body);
  }

  @Post('working-hours')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  workingHours(@Body() body: any) {
    return this.settings.setWorkingHours(body.hours || body);
  }

  @Post('automations')
  @Roles(UserRole.SUPER_ADMIN)
  automation(@Body() body: any) {
    return this.settings.upsertAutomation(body);
  }
}
