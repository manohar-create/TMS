import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { CurrentUser } from '../common/decorators';
import { JwtAuthGuard } from '../common/guards';
import { DashboardService } from './dashboard.service';

class UpdateWidgetsDto {
  @IsArray()
  widgets: string[];

  @IsOptional()
  @IsString()
  theme?: string;
}

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboard: DashboardService) {}

  @Get()
  get(@CurrentUser() user: { id: string; role: string; name: string }) {
    return this.dashboard.getDashboard(user);
  }

  @Patch('widgets')
  updateWidgets(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateWidgetsDto,
  ) {
    return this.dashboard.updateWidgets(userId, dto.widgets, dto.theme);
  }
}
