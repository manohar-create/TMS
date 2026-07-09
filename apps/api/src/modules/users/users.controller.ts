import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { IsEmail, IsEnum, IsOptional, IsString } from "class-validator";
import { Roles, UserRole } from "../../common/auth";
import { RolesGuard } from "../../common/roles.guard";

class CreateUserDto {
  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsEnum(UserRole)
  role!: UserRole;
}

const users: Array<{ id: string; name: string; email: string; role: UserRole }> = [];

@Controller("users")
@UseGuards(RolesGuard)
export class UsersController {
  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  list() {
    return users;
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@Body() dto: CreateUserDto) {
    const exists = users.some((u) => u.email.toLowerCase() === dto.email.toLowerCase());
    if (exists) {
      return { error: "Duplicate email" };
    }

    const created = {
      id: `usr-${users.length + 1}`,
      name: dto.name,
      email: dto.email,
      role: dto.role
    };
    users.push(created);
    return created;
  }
}
