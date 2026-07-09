import { Body, Controller, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString
} from "class-validator";
import { RolesGuard } from "../../common/roles.guard";

enum TaskStatus {
  NEW = "NEW",
  OPEN = "OPEN",
  ASSIGNED = "ASSIGNED",
  IN_PROGRESS = "IN_PROGRESS",
  WAITING = "WAITING",
  BLOCKED = "BLOCKED",
  COMPLETED = "COMPLETED",
  CLOSED = "CLOSED",
  REJECTED = "REJECTED",
  CANCELLED = "CANCELLED"
}

enum Priority {
  CRITICAL = "CRITICAL",
  HIGH = "HIGH",
  MEDIUM = "MEDIUM",
  LOW = "LOW"
}

enum TaskSource {
  MANUAL = "MANUAL",
  PROJECT = "PROJECT",
  EMAIL = "EMAIL",
  MICROSOFT_TEAMS = "MICROSOFT_TEAMS",
  EXCEL_IMPORT = "EXCEL_IMPORT",
  API = "API",
  RECURRING_TASK = "RECURRING_TASK"
}

class CreateTaskDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  projectId?: string;

  @IsOptional()
  @IsString()
  entityId?: string;

  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsNumber()
  estimatedHours?: number;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskSource)
  source?: TaskSource;

  @IsOptional()
  @IsBoolean()
  approvalRequired?: boolean;
}

const tasks: Array<{
  id: string;
  taskNo: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  source: TaskSource;
  assigneeId?: string;
  dueDate?: string;
  startDate?: string;
  completionPercent: number;
}> = [];

@Controller("tasks")
@UseGuards(RolesGuard)
export class TasksController {
  @Get()
  list() {
    return tasks;
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return tasks.find((task) => task.id === id) || { error: "Task not found" };
  }

  @Post()
  create(@Body() dto: CreateTaskDto) {
    const taskNo = `TASK-${String(tasks.length + 1).padStart(5, "0")}`;
    const created = {
      id: `t-${tasks.length + 1}`,
      taskNo,
      title: dto.title,
      status: dto.status ?? TaskStatus.NEW,
      priority: dto.priority ?? Priority.MEDIUM,
      source: dto.source ?? TaskSource.MANUAL,
      assigneeId: dto.assigneeId,
      dueDate: dto.dueDate,
      startDate: dto.startDate,
      completionPercent: 0
    };
    tasks.push(created);
    return created;
  }

  @Put(":id/status")
  updateStatus(@Param("id") id: string, @Body() body: { status: TaskStatus }) {
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      return { error: "Task not found" };
    }
    task.status = body.status;
    task.completionPercent = body.status === TaskStatus.COMPLETED ? 100 : task.completionPercent;
    return task;
  }
}
