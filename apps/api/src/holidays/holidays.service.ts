import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HolidaysService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.holiday.findMany({ where: { organizationId }, orderBy: { date: 'asc' } });
  }

  create(organizationId: string, data: { name: string; date: string; country?: string }) {
    return this.prisma.holiday.create({
      data: { organizationId, name: data.name, date: new Date(data.date), country: data.country },
    });
  }

  remove(id: string) {
    return this.prisma.holiday.delete({ where: { id } });
  }
}
