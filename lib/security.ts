import type { Role } from "./types";

export const permissionsByRole: Record<Role, string[]> = {
  "Super Admin": [
    "project:create",
    "project:read",
    "project:update",
    "project:delete",
    "entity:manage",
    "team:manage",
    "task:manage",
    "user:manage",
    "integration:configure",
    "analytics:read",
    "audit:read",
    "settings:manage"
  ],
  Manager: [
    "project:create",
    "project:read",
    "project:update",
    "entity:manage",
    "team:manage",
    "task:create",
    "task:assign",
    "task:update",
    "file:upload",
    "report:read",
    "milestone:manage"
  ],
  "Team Lead": [
    "project:read",
    "task:create",
    "task:assign",
    "task:review",
    "task:update",
    "task:approve",
    "file:upload"
  ],
  Employee: [
    "project:read:permitted",
    "task:read:assigned",
    "task:update:own",
    "task:comment",
    "file:upload",
    "task:complete:own"
  ]
};

export function can(role: Role, permission: string) {
  return permissionsByRole[role].includes(permission);
}

export function requirePermission(role: Role, permission: string) {
  if (!can(role, permission)) {
    throw new Error(`Role ${role} is not allowed to ${permission}`);
  }
}
