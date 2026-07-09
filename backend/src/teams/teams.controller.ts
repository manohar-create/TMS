import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';

@ApiTags('Teams')
@ApiBearerAuth()
@Controller('teams')
export class TeamsController {
  constructor(private teamsService: TeamsService) {}

  @Get()
  @ApiOperation({ summary: 'List all teams' })
  findAll() {
    return this.teamsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get team details' })
  findOne(@Param('id') id: string) {
    return this.teamsService.findOne(id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Create team' })
  create(@Body() dto: CreateTeamDto, @User('id') actorId: string) {
    return this.teamsService.create(dto, actorId);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD')
  @ApiOperation({ summary: 'Update team' })
  update(@Param('id') id: string, @Body() dto: UpdateTeamDto, @User('id') actorId: string) {
    return this.teamsService.update(id, dto, actorId);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Archive team' })
  remove(@Param('id') id: string, @User('id') actorId: string) {
    return this.teamsService.remove(id, actorId);
  }
}
