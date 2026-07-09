import {
  Body, Controller, Get, Param, Post, Query, UseGuards,
} from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { IntegrationsService } from './integrations.service';

@Controller('integrations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IntegrationsController {
  constructor(private integrations: IntegrationsService) {}

  @Get('suggestions')
  listSuggestions(@Query('status') status?: string) {
    return this.integrations.listSuggestions(status);
  }

  /**
   * Webhook-style ingestion (Outlook / Teams via Microsoft Graph subscriptions).
   * Also used by the in-app simulator so the flow can be demoed without a tenant.
   */
  @Post('ingest')
  ingest(@Body() dto: any) {
    return this.integrations.ingestMessage(dto);
  }

  @Post('suggestions/:id/accept')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  accept(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() overrides: any) {
    return this.integrations.acceptSuggestion(user, id, overrides ?? {});
  }

  @Post('suggestions/:id/ignore')
  ignore(@Param('id') id: string) {
    return this.integrations.ignoreSuggestion(id);
  }
}
