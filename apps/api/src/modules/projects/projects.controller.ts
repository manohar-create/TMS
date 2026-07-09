import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString
} from "class-validator";
import { Roles, UserRole } from "../../common/auth";
import { RolesGuard } from "../../common/roles.guard";

enum ProjectStatus {
  NEW = "NEW",
  ACTIVE = "ACTIVE",
  DELAYED = "DELAYED",
  COMPLETED = "COMPLETED"
}

type ProjectRecord = {
  id: string;
  name: string;
  code: string;
  customerName?: string;
  managerId?: string;
  status: ProjectStatus;
  priority?: string;
  progressPercent: number;
  startDate?: string;
  endDate?: string;
  modulesIncluded: string[];
  autoTasks: string[];
};

class CreateProjectDto {
  @IsString()
  name!: string;

  @IsString()
  code!: string;

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  managerId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsNumber()
  budget?: number;

  @IsOptional()
  @IsArray()
  modulesIncluded?: string[];
}

const projects: ProjectRecord[] = [];

@Controller("projects")
@UseGuards(RolesGuard)
export class ProjectsController {
  @Get()
  list() {
    return projects;
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@Body() dto: CreateProjectDto) {
    const duplicateName = projects.some(
      (project) => project.name.toLowerCase() === dto.name.toLowerCase()
    );
    if (duplicateName) {
      return { error: "Project name already exists" };
    }

    const duplicateCode = projects.some(
      (project) => project.code.toLowerCase() === dto.code.toLowerCase()
    );
    if (duplicateCode) {
      return { error: "Project code already exists" };
    }

    const templateTasks = [
      "Kickoff Meeting",
      "Requirement Gathering",
      "Configuration",
      "Testing",
      "Training",
      "Go Live",
      "Hypercare",
      "Closure"
    ];

    const created: ProjectRecord = {
      id: `prj-${projects.length + 1}`,
      name: dto.name,
      code: dto.code,
      customerName: dto.customerName,
      managerId: dto.managerId,
      status: dto.status ?? ProjectStatus.NEW,
      priority: dto.priority ?? "MEDIUM",
      progressPercent: 0,
      startDate: dto.startDate,
      endDate: dto.endDate,
      modulesIncluded: dto.modulesIncluded ?? [],
      autoTasks: templateTasks
    };
    projects.push(created);
    return created;
  }
}
