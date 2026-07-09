import type { Role } from "./enums";

// Capability matrix derived from the product spec. Each capability maps to the
// set of roles allowed to perform it.
export const CAPABILITIES = {
  "project:create": ["SUPER_ADMIN", "MANAGER"],
  "project:edit": ["SUPER_ADMIN", "MANAGER"],
  "project:delete": ["SUPER_ADMIN"],
  "entity:create": ["SUPER_ADMIN", "MANAGER"],
  "entity:edit": ["SUPER_ADMIN", "MANAGER"],
  "entity:delete": ["SUPER_ADMIN", "MANAGER"],
  "team:create": ["SUPER_ADMIN", "MANAGER"],
  "team:edit": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"],
  "team:delete": ["SUPER_ADMIN", "MANAGER"],
  "task:create": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"],
  "task:assign": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"],
  "task:approve": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"],
  "task:delete": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"],
  "user:invite": ["SUPER_ADMIN", "MANAGER"],
  "user:manage": ["SUPER_ADMIN", "MANAGER"],
  "user:delete": ["SUPER_ADMIN"],
  "settings:manage": ["SUPER_ADMIN"],
  "settings:integrations": ["SUPER_ADMIN"],
  "reports:view": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"],
  "milestone:create": ["SUPER_ADMIN", "MANAGER"],
  "analytics:view": ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"],
} as const;

export type Capability = keyof typeof CAPABILITIES;

export function can(role: Role | string | undefined, capability: Capability): boolean {
  if (!role) return false;
  const allowed = CAPABILITIES[capability] as readonly string[];
  return allowed.includes(role);
}

export function isAdmin(role?: string): boolean {
  return role === "SUPER_ADMIN";
}

export function isManagerOrAbove(role?: string): boolean {
  return role === "SUPER_ADMIN" || role === "MANAGER";
}
