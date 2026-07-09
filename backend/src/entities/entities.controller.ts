import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { EntitiesService } from './entities.service';
import { CreateEntityDto, UpdateEntityDto } from './dto/entity.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';

@ApiTags('Entities')
@ApiBearerAuth()
@Controller('entities')
export class EntitiesController {
  constructor(private entitiesService: EntitiesService) {}

  @Get('project/:projectId')
  @ApiOperation({ summary: 'List entities by project' })
  findByProject(@Param('projectId') projectId: string) {
    return this.entitiesService.findByProject(projectId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get entity details' })
  findOne(@Param('id') id: string) {
    return this.entitiesService.findOne(id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Create entity' })
  create(@Body() dto: CreateEntityDto, @User('id') actorId: string) {
    return this.entitiesService.create(dto, actorId);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Update entity' })
  update(@Param('id') id: string, @Body() dto: UpdateEntityDto, @User('id') actorId: string) {
    return this.entitiesService.update(id, dto, actorId);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Delete entity' })
  remove(@Param('id') id: string, @User('id') actorId: string) {
    return this.entitiesService.remove(id, actorId);
  }
}
