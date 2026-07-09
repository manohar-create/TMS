import {
  Body, Controller, Delete, Get, Param, Post, Put, UseGuards,
} from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SettingsService } from './settings.service';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private settings: SettingsService) {}

  @Get()
  getAll() {
    return this.settings.getAll();
  }

  @Put(':key')
  @Roles('SUPER_ADMIN', 'MANAGER')
  set(@CurrentUser() user: AuthUser, @Param('key') key: string, @Body() body: { value: unknown }) {
    return this.settings.set(user, key, body.value);
  }

  // Templates
  @Get('templates/all')
  listTemplates() {
    return this.settings.listTemplates();
  }

  @Post('templates')
  @Roles('SUPER_ADMIN', 'MANAGER')
  saveTemplate(@CurrentUser() user: AuthUser, @Body() dto: any) {
    return this.settings.saveTemplate(user, dto);
  }

  @Delete('templates/:id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  deleteTemplate(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.settings.deleteTemplate(user, id);
  }

  // Holidays
  @Get('holidays/all')
  listHolidays() {
    return this.settings.listHolidays();
  }

  @Post('holidays')
  @Roles('SUPER_ADMIN', 'MANAGER')
  addHoliday(@Body() dto: { name: string; date: string; country?: string }) {
    return this.settings.addHoliday(dto);
  }

  @Delete('holidays/:id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  removeHoliday(@Param('id') id: string) {
    return this.settings.removeHoliday(id);
  }

  // Integrations
  @Get('integrations/all')
  @Roles('SUPER_ADMIN', 'MANAGER')
  listIntegrations() {
    return this.settings.listIntegrations();
  }

  @Put('integrations/:provider')
  @Roles('SUPER_ADMIN')
  upsertIntegration(
    @CurrentUser() user: AuthUser,
    @Param('provider') provider: string,
    @Body() dto: { enabled: boolean; config?: any },
  ) {
    return this.settings.upsertIntegration(user, provider, dto);
  }

  // API keys
  @Get('api-keys/mine')
  listApiKeys(@CurrentUser() user: AuthUser) {
    return this.settings.listApiKeys(user.id);
  }

  @Post('api-keys')
  createApiKey(@CurrentUser() user: AuthUser, @Body() body: { name: string }) {
    return this.settings.createApiKey(user, body.name);
  }

  @Delete('api-keys/:id')
  revokeApiKey(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.settings.revokeApiKey(user, id);
  }
}
