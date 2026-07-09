import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async search(@CurrentUser() user: AuthUser, @Query('q') q: string) {
    if (!q || q.trim().length < 2) return { projects: [], tasks: [], users: [], entities: [] };
    const query = q.trim();
    const insensitive = { contains: query, mode: 'insensitive' as const };
    const isPrivileged = user.role === Role.SUPER_ADMIN || user.role === Role.MANAGER;

    const [projects, tasks, users, entities] = await Promise.all([
      this.prisma.project.findMany({
        where: {
          AND: [
            isPrivileged ? {} : { OR: [{ managerId: user.id }, { members: { some: { userId: user.id } } }] },
            { OR: [{ name: insensitive }, { code: insensitive }, { client: insensitive }, { country: insensitive }] },
          ],
        },
        select: { id: true, name: true, code: true, status: true, color: true, country: true },
        take: 8,
      }),
      this.prisma.task.findMany({
        where: {
          AND: [
            isPrivileged
              ? {}
              : {
                  OR: [
                    { assigneeId: user.id },
                    { createdById: user.id },
                    { team: { members: { some: { userId: user.id } } } },
                  ],
                },
            { archived: false },
            { OR: [{ title: insensitive }, { description: insensitive }, { tags: { has: query } }] },
          ],
        },
        select: {
          id: true, taskNumber: true, title: true, status: true, priority: true,
          project: { select: { name: true, color: true } },
        },
        take: 10,
      }),
      this.prisma.user.findMany({
        where: {
          OR: [{ name: insensitive }, { email: insensitive }, { employeeId: insensitive }, { country: insensitive }],
        },
        select: { id: true, name: true, email: true, role: true, avatarUrl: true, department: true },
        take: 8,
      }),
      this.prisma.entity.findMany({
        where: { OR: [{ name: insensitive }, { code: insensitive }, { country: insensitive }] },
        select: {
          id: true, name: true, code: true, country: true, status: true,
          project: { select: { id: true, name: true } },
        },
        take: 8,
      }),
    ]);
    return { projects, tasks, users, entities };
  }
}
