import { Controller, Get, Patch, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';

@ApiTags('Settings')
@ApiBearerAuth()
@Controller('settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user settings' })
  getSettings(@User('id') userId: string) {
    return this.settingsService.getUserSettings(userId);
  }

  @Patch()
  @ApiOperation({ summary: 'Update user settings' })
  updateSettings(@User('id') userId: string, @Body() data: any) {
    return this.settingsService.updateUserSettings(userId, data);
  }

  @Get('templates')
  @ApiOperation({ summary: 'Get task templates' })
  getTemplates() {
    return this.settingsService.getTaskTemplates();
  }

  @Post('templates')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Create task template' })
  createTemplate(@Body() data: any) {
    return this.settingsService.createTaskTemplate(data);
  }

  @Get('holidays')
  @ApiOperation({ summary: 'Get holiday calendar' })
  getHolidays(@Query('country') country?: string) {
    return this.settingsService.getHolidays(country);
  }

  @Get('business-rules')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Get business rules' })
  getBusinessRules() {
    return this.settingsService.getBusinessRules();
  }

  @Get('automation-rules')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Get automation rules' })
  getAutomationRules() {
    return this.settingsService.getAutomationRules();
  }

  @Get('api-keys')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Get API keys' })
  getApiKeys(@User('id') userId: string) {
    return this.settingsService.getApiKeys(userId);
  }
}
