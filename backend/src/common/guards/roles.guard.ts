import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles?.length) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException('Access denied');

    const roleHierarchy: Record<UserRole, number> = {
      SUPER_ADMIN: 4,
      MANAGER: 3,
      TEAM_LEAD: 2,
      EMPLOYEE: 1,
    };

    const userLevel = roleHierarchy[user.role as UserRole] ?? 0;
    const hasRole = requiredRoles.some((role) => userLevel >= roleHierarchy[role]);
    if (!hasRole) throw new ForbiddenException('Insufficient permissions');
    return true;
  }
}
