import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  summary(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.summary(user);
  }

  @Get('charts')
  charts(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.charts(user);
  }

  @Get('recent-activity')
  recentActivity(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.recentActivity(user);
  }

  @Get('upcoming-deadlines')
  upcomingDeadlines(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.upcomingDeadlines(user);
  }
}
