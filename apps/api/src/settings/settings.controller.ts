import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsObject, IsString } from 'class-validator';
import { UserRole } from '@taskflow/database';
import { SettingsService } from './settings.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

class UpdateSettingsDto {
  @IsObject()
  settings!: Record<string, unknown>;
}

class ApiKeyDto {
  @IsString()
  name!: string;
}

@Controller('settings')
@UseGuards(RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('organization')
  getOrganizationSettings(@CurrentUser() user: AuthenticatedUser) {
    return this.settingsService.getOrganizationSettings(user.organizationId);
  }

  @Patch('organization')
  @Roles(UserRole.SUPER_ADMIN)
  updateOrganizationSettings(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateSettingsDto) {
    return this.settingsService.updateOrganizationSettings(user.organizationId, dto.settings);
  }

  @Get('api-keys')
  @Roles(UserRole.SUPER_ADMIN)
  listApiKeys(@CurrentUser() user: AuthenticatedUser) {
    return this.settingsService.listApiKeys(user.organizationId);
  }

  @Post('api-keys')
  @Roles(UserRole.SUPER_ADMIN)
  createApiKey(@CurrentUser() user: AuthenticatedUser, @Body() dto: ApiKeyDto) {
    return this.settingsService.createApiKey(user.organizationId, dto.name);
  }

  @Delete('api-keys/:id')
  @Roles(UserRole.SUPER_ADMIN)
  revokeApiKey(@Param('id') id: string) {
    return this.settingsService.revokeApiKey(id);
  }
}
