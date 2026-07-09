import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { IsArray, IsOptional, IsString } from "class-validator";
import { Roles, UserRole } from "../../common/auth";
import { RolesGuard } from "../../common/roles.guard";

class CreateTeamDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  managerId?: string;

  @IsOptional()
  @IsArray()
  members?: string[];
}

const teams: Array<{ id: string; name: string; description?: string; managerId?: string; members: string[] }> = [];

@Controller("teams")
@UseGuards(RolesGuard)
export class TeamsController {
  @Get()
  list() {
    return teams;
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.TEAM_LEAD)
  create(@Body() dto: CreateTeamDto) {
    const duplicate = teams.some((team) => team.name.toLowerCase() === dto.name.toLowerCase());
    if (duplicate) {
      return { error: "Team name already exists" };
    }

    const created = {
      id: `team-${teams.length + 1}`,
      name: dto.name,
      description: dto.description,
      managerId: dto.managerId,
      members: dto.members ?? []
    };
    teams.push(created);
    return created;
  }
}
