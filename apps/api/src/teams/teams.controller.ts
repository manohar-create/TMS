import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { CurrentUser, Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { CreateTeamDto, TeamMembersDto, UpdateTeamDto } from './dto';
import { TeamsService } from './teams.service';

@ApiTags('teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teams')
export class TeamsController {
  constructor(private teams: TeamsService) {}

  @Get()
  findAll() {
    return this.teams.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.teams.findOne(id);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@Body() dto: CreateTeamDto, @CurrentUser('id') actorId: string) {
    return this.teams.create(dto, actorId);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTeamDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.teams.update(id, dto, actorId);
  }

  @Post(':id/members')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  setMembers(
    @Param('id') id: string,
    @Body() dto: TeamMembersDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.teams.setMembers(id, dto, actorId);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.teams.remove(id, actorId);
  }
}
