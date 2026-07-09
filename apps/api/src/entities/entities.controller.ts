import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@tms/shared';
import { CurrentUser, Roles } from '../common/decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { CreateEntityDto, UpdateEntityDto } from './dto';
import { EntitiesService } from './entities.service';

@ApiTags('entities')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('entities')
export class EntitiesController {
  constructor(private entities: EntitiesService) {}

  @Get()
  findAll(@Query('projectId') projectId?: string) {
    return this.entities.findAll(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.entities.findOne(id);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  create(@Body() dto: CreateEntityDto, @CurrentUser('id') actorId: string) {
    return this.entities.create(dto, actorId);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEntityDto,
    @CurrentUser('id') actorId: string,
  ) {
    return this.entities.update(id, dto, actorId);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  remove(@Param('id') id: string, @CurrentUser('id') actorId: string) {
    return this.entities.remove(id, actorId);
  }
}
