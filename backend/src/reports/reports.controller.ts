import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('projects')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Project report' })
  projectReport(@Query('projectId') projectId?: string) {
    return this.reportsService.projectReport(projectId);
  }

  @Get('employee-performance')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  @ApiOperation({ summary: 'Employee performance report' })
  employeePerformance() {
    return this.reportsService.employeePerformance();
  }

  @Get('delayed-tasks')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  @ApiOperation({ summary: 'Delayed tasks report' })
  delayedTasks() {
    return this.reportsService.delayedTasks();
  }

  @Get('country')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Country-wise project report' })
  countryReport() {
    return this.reportsService.countryReport();
  }

  @Get('department')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Department report' })
  departmentReport() {
    return this.reportsService.departmentReport();
  }
}
