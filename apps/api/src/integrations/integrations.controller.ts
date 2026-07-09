import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { CurrentUser, Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { IntegrationsService } from './integrations.service';

@ApiTags('integrations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('integrations')
export class IntegrationsController {
  constructor(private integrations: IntegrationsService) {}

  @Get()
  status() {
    return this.integrations.status();
  }

  @Post(':provider/connect')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  connect(@Param('provider') provider: 'outlook' | 'teams') {
    return this.integrations.connect(provider);
  }

  @Post(':provider/disconnect')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  disconnect(@Param('provider') provider: string) {
    return this.integrations.disconnect(provider);
  }

  @Post('email/ingest')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  ingestEmail(@Body() body: any) {
    return this.integrations.ingestEmail(body);
  }

  @Post('teams/ingest')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  ingestTeams(@Body() body: any) {
    return this.integrations.ingestTeamsMessage(body);
  }

  @Get('email/suggestions')
  emailSuggestions() {
    return this.integrations.listEmailSuggestions();
  }

  @Get('teams/suggestions')
  teamsSuggestions() {
    return this.integrations.listTeamsSuggestions();
  }

  @Post('email/suggestions/:id/accept')
  acceptEmail(
    @Param('id') id: string,
    @Body() body: any,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.integrations.acceptEmailSuggestion(id, user, body);
  }

  @Post('email/suggestions/:id/ignore')
  ignoreEmail(@Param('id') id: string) {
    return this.integrations.ignoreEmailSuggestion(id);
  }

  @Post('teams/suggestions/:id/accept')
  acceptTeams(
    @Param('id') id: string,
    @Body() body: any,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.integrations.acceptTeamsSuggestion(id, user, body?.projectId);
  }

  @Post('teams/suggestions/:id/ignore')
  ignoreTeams(@Param('id') id: string) {
    return this.integrations.ignoreTeamsSuggestion(id);
  }

  @Post('demo/seed')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  seedDemo() {
    return this.integrations.seedDemoSuggestions();
  }
}
