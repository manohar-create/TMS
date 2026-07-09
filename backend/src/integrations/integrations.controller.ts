import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IntegrationsService } from './integrations.service';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';
import { IntegrationType } from '@prisma/client';

@ApiTags('Integrations')
@ApiBearerAuth()
@Controller('integrations')
export class IntegrationsController {
  constructor(private integrationsService: IntegrationsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'List integrations' })
  getIntegrations() {
    return this.integrationsService.getIntegrations();
  }

  @Post('connect/:type')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Connect integration' })
  connect(@Param('type') type: IntegrationType, @Body() config?: any) {
    return this.integrationsService.connect(type, config);
  }

  @Get('email-suggestions')
  @ApiOperation({ summary: 'Get email task suggestions' })
  getEmailSuggestions(@User('id') userId: string) {
    return this.integrationsService.getEmailSuggestions(userId);
  }

  @Post('email-suggestions/:id/accept')
  @ApiOperation({ summary: 'Accept email suggestion and create task' })
  acceptSuggestion(@Param('id') id: string, @User('id') userId: string) {
    return this.integrationsService.acceptEmailSuggestion(id, userId);
  }

  @Post('teams/suggest')
  @ApiOperation({ summary: 'Process Teams message for task suggestion' })
  processTeams(@Body() data: any, @User('id') userId: string) {
    return this.integrationsService.processTeamsMessage({ ...data, userId });
  }

  @Post('email/webhook')
  @ApiOperation({ summary: 'Process incoming email webhook' })
  processEmail(@Body() data: any, @User('id') userId: string) {
    return this.integrationsService.processEmailSuggestion({ ...data, userId });
  }
}
