import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { IntegrationProvider, UserRole } from '@taskflow/database';
import { IntegrationsService } from './integrations.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

class SimulateEmailDto {
  @IsString()
  subject!: string;

  @IsString()
  sender!: string;

  @IsString()
  bodyPreview!: string;

  @IsOptional()
  @IsArray()
  recipients?: string[];
}

class SimulateTeamsMessageDto {
  @IsString()
  channel!: string;

  @IsString()
  sender!: string;

  @IsString()
  message!: string;
}

@Controller('integrations')
@UseGuards(RolesGuard)
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.integrationsService.list(user.organizationId);
  }

  @Post(':provider/connect')
  @Roles(UserRole.SUPER_ADMIN)
  connect(@CurrentUser() user: AuthenticatedUser, @Param('provider') provider: IntegrationProvider) {
    return this.integrationsService.connect(user.organizationId, user.id, provider);
  }

  @Post(':provider/disconnect')
  @Roles(UserRole.SUPER_ADMIN)
  disconnect(@CurrentUser() user: AuthenticatedUser, @Param('provider') provider: IntegrationProvider) {
    return this.integrationsService.disconnect(user.organizationId, provider);
  }

  @Get('emails')
  listEmails() {
    return this.integrationsService.listEmails();
  }

  @Get('teams-messages')
  listTeamsMessages() {
    return this.integrationsService.listTeamsMessages();
  }

  @Post('emails/simulate')
  simulateEmail(@Body() dto: SimulateEmailDto) {
    return this.integrationsService.simulateEmail(dto);
  }

  @Post('teams-messages/simulate')
  simulateTeamsMessage(@Body() dto: SimulateTeamsMessageDto) {
    return this.integrationsService.simulateTeamsMessage(dto);
  }

  @Post('emails/:id/convert-to-task')
  convertEmail(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.integrationsService.convertEmailToTask(user, id);
  }

  @Post('teams-messages/:id/convert-to-task')
  convertTeamsMessage(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.integrationsService.convertTeamsMessageToTask(user, id);
  }

  @Post('emails/:id/dismiss')
  dismissEmail(@Param('id') id: string) {
    return this.integrationsService.dismissEmail(id);
  }

  @Post('teams-messages/:id/dismiss')
  dismissTeamsMessage(@Param('id') id: string) {
    return this.integrationsService.dismissTeamsMessage(id);
  }
}
