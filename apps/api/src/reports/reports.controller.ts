import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
export class ReportsController {
  constructor(private reports: ReportsService) {}

  @Get('projects')
  projectReport() {
    return this.reports.projectReport();
  }

  @Get('employee-performance')
  employeePerformance() {
    return this.reports.employeePerformance();
  }

  @Get('delayed-tasks')
  delayedTasks() {
    return this.reports.delayedTasks();
  }

  @Get('task-completion')
  taskCompletion() {
    return this.reports.taskCompletion();
  }

  @Get('countries')
  countryReport() {
    return this.reports.countryReport();
  }

  @Get('departments')
  departmentReport() {
    return this.reports.departmentReport();
  }

  @Get('resource-utilization')
  resourceUtilization() {
    return this.reports.resourceUtilization();
  }

  @Get('timeline/:projectId')
  projectTimeline(@Param('projectId') projectId: string) {
    return this.reports.projectTimeline(projectId);
  }
}
