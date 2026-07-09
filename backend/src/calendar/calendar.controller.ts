import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CalendarService } from './calendar.service';
import { User } from '../common/decorators/user.decorator';

@ApiTags('Calendar')
@ApiBearerAuth()
@Controller('calendar')
export class CalendarController {
  constructor(private calendarService: CalendarService) {}

  @Get()
  @ApiOperation({ summary: 'Get calendar events' })
  getEvents(
    @Query('start') start: string,
    @Query('end') end: string,
    @Query('projectId') projectId?: string,
    @User('id') userId?: string,
  ) {
    return this.calendarService.getEvents({ start, end, userId, projectId });
  }
}
