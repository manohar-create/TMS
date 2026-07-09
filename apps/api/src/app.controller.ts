import { Controller, Get } from '@nestjs/common';
import { Public } from './common/decorators';

@Controller()
export class AppController {
  @Public()
  @Get()
  root() {
    return {
      name: 'Nexus TMS API',
      version: '1.0.0',
      docs: '/api/docs',
    };
  }
}
