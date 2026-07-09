import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reports: ReportsService) {}

  @Get('projects')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  projects() {
    return this.reports.projectReport();
  }

  @Get('employees')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  employees() {
    return this.reports.employeePerformance();
  }

  @Get('delayed-tasks')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  delayed() {
    return this.reports.delayedTasks();
  }

  @Get('countries')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  countries() {
    return this.reports.countryWise();
  }

  @Get('departments')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  departments() {
    return this.reports.departmentReport();
  }

  @Get('utilization')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  utilization() {
    return this.reports.resourceUtilization();
  }
}
