import { prisma } from "@/lib/prisma";
import { ok, handle, requireUser } from "@/lib/api";
import { taskVisibilityWhere } from "@/lib/scope";
import { labelize } from "@/lib/enums";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const scope = await taskVisibilityWhere(user);
    const now = new Date();
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const projScope = user.role === "EMPLOYEE" ? { members: { some: { userId: user.id } } } : {};

    const [
      totalProjects, activeProjects, delayedProjects, completedProjects,
      totalTasks, pendingTasks, overdueTasks, todayTasks, highPriorityTasks,
      myTasks, myCompleted,
      projects, byStatus, byPriority,
      recentActivities, upcomingTasks,
    ] = await Promise.all([
      prisma.project.count({ where: projScope }),
      prisma.project.count({ where: { ...projScope, status: "ACTIVE" } }),
      prisma.project.count({ where: { ...projScope, status: "DELAYED" } }),
      prisma.project.count({ where: { ...projScope, status: "COMPLETED" } }),
      prisma.task.count({ where: scope }),
      prisma.task.count({ where: { AND: [scope, { status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } }] } }),
      prisma.task.count({ where: { AND: [scope, { dueDate: { lt: now }, status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } }] } }),
      prisma.task.count({ where: { AND: [scope, { dueDate: { gte: todayStart, lte: todayEnd } }] } }),
      prisma.task.count({ where: { AND: [scope, { priority: { in: ["CRITICAL", "HIGH"] }, status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } }] } }),
      prisma.task.count({ where: { assigneeId: user.id } }),
      prisma.task.count({ where: { assigneeId: user.id, status: { in: ["COMPLETED", "CLOSED"] } } }),
      prisma.project.findMany({ where: projScope, select: { id: true, name: true, progress: true, color: true, status: true, country: true }, orderBy: { createdAt: "desc" }, take: 8 }),
      prisma.task.groupBy({ by: ["status"], _count: true, where: scope }),
      prisma.task.groupBy({ by: ["priority"], _count: true, where: scope }),
      prisma.activity.findMany({ orderBy: { createdAt: "desc" }, take: 12, include: { user: { select: { name: true, profilePicture: true } } } }),
      prisma.task.findMany({
        where: { AND: [scope, { dueDate: { gte: todayStart }, status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } }] },
        orderBy: { dueDate: "asc" }, take: 6,
        include: { project: { select: { name: true, color: true } } },
      }),
    ]);

    // Team performance: completion rate across all in-scope tasks.
    const doneCount = await prisma.task.count({ where: { AND: [scope, { status: { in: ["COMPLETED", "CLOSED"] } }] } });
    const teamPerformance = totalTasks === 0 ? 0 : Math.round((doneCount / totalTasks) * 100);
    const personalPerformance = myTasks === 0 ? 0 : Math.round((myCompleted / myTasks) * 100);

    // Country-wise project distribution
    const countryMap = new Map<string, number>();
    for (const p of await prisma.project.findMany({ where: projScope, select: { country: true } })) {
      const c = p.country || "Unknown";
      countryMap.set(c, (countryMap.get(c) || 0) + 1);
    }

    // Monthly performance: tasks completed per month (last 6 months) via activities
    const months: { month: string; completed: number; created: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i, 1);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setMonth(end.getMonth() + 1);
      const [completed, createdCount] = await Promise.all([
        prisma.task.count({ where: { AND: [scope, { updatedAt: { gte: d, lt: end }, status: { in: ["COMPLETED", "CLOSED"] } }] } }),
        prisma.task.count({ where: { AND: [scope, { createdAt: { gte: d, lt: end } }] } }),
      ]);
      months.push({ month: d.toLocaleString("en-US", { month: "short" }), completed, created: createdCount });
    }

    return ok({
      cards: {
        totalProjects, activeProjects, delayedProjects, completedProjects,
        totalTasks, pendingTasks, overdueTasks, todayTasks, highPriorityTasks,
        teamPerformance, personalPerformance,
      },
      projects,
      priorityDistribution: byPriority.map((p) => ({ name: labelize(p.priority), value: p._count, key: p.priority })),
      statusDistribution: byStatus.map((s) => ({ name: labelize(s.status), value: s._count, key: s.status })),
      countryProjects: Array.from(countryMap.entries()).map(([name, value]) => ({ name, value })),
      monthly: months,
      recentActivities,
      upcomingTasks,
    });
  });
}
