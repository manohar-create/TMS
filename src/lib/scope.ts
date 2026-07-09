import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

// Builds a Prisma `where` clause restricting which tasks a user may see.
// - SUPER_ADMIN / MANAGER: everything
// - TEAM_LEAD: project & team tasks, plus anything they report/assign/create
// - EMPLOYEE: assigned tasks, team tasks for their teams, project tasks in
//   projects they are members of, and individual tasks they own
export async function taskVisibilityWhere(user: {
  id: string;
  role: string;
}): Promise<Prisma.TaskWhereInput> {
  if (user.role === "SUPER_ADMIN" || user.role === "MANAGER") return {};

  const [teamIds, projectIds] = await Promise.all([
    prisma.teamMember.findMany({ where: { userId: user.id }, select: { teamId: true } }),
    prisma.projectMember.findMany({ where: { userId: user.id }, select: { projectId: true } }),
  ]);
  const teams = teamIds.map((t) => t.teamId);
  const projects = projectIds.map((p) => p.projectId);

  return {
    OR: [
      { assigneeId: user.id },
      { reporterId: user.id },
      { createdById: user.id },
      { teamId: { in: teams } },
      { visibility: "PROJECT", projectId: { in: projects } },
    ],
  };
}
