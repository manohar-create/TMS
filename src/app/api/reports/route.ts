import { prisma } from "@/lib/prisma";
import { ok, handle, requireCapability } from "@/lib/api";

export async function GET() {
  return handle(async () => {
    await requireCapability("reports:view");

    const [projects, users] = await Promise.all([
      prisma.project.findMany({
        select: {
          id: true, name: true, code: true, status: true, progress: true,
          country: true, startDate: true, endDate: true, priority: true,
          _count: { select: { tasks: true, entities: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.findMany({
        select: { id: true, name: true, department: true, designation: true },
      }),
    ]);

    // Employee performance
    const employeePerformance = await Promise.all(
      users.map(async (u) => {
        const [assigned, completed, overdue] = await Promise.all([
          prisma.task.count({ where: { assigneeId: u.id } }),
          prisma.task.count({ where: { assigneeId: u.id, status: { in: ["COMPLETED", "CLOSED"] } } }),
          prisma.task.count({ where: { assigneeId: u.id, dueDate: { lt: new Date() }, status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } } }),
        ]);
        return {
          id: u.id, name: u.name, department: u.department, designation: u.designation,
          assigned, completed, overdue,
          completionRate: assigned === 0 ? 0 : Math.round((completed / assigned) * 100),
        };
      }),
    );

    // Delayed tasks
    const delayedTasks = await prisma.task.findMany({
      where: { dueDate: { lt: new Date() }, status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } },
      select: {
        id: true, code: true, title: true, dueDate: true, priority: true, status: true,
        project: { select: { name: true } },
        assignee: { select: { name: true } },
      },
      orderBy: { dueDate: "asc" },
      take: 50,
    });

    // Department distribution
    const deptMap = new Map<string, number>();
    for (const u of users) {
      const d = u.department || "Unassigned";
      deptMap.set(d, (deptMap.get(d) || 0) + 1);
    }

    // Country-wise report
    const countryMap = new Map<string, { projects: number }>();
    for (const p of projects) {
      const c = p.country || "Unknown";
      const cur = countryMap.get(c) || { projects: 0 };
      cur.projects += 1;
      countryMap.set(c, cur);
    }

    return ok({
      projects,
      employeePerformance: employeePerformance.sort((a, b) => b.completionRate - a.completionRate),
      delayedTasks,
      departmentDistribution: Array.from(deptMap.entries()).map(([name, value]) => ({ name, value })),
      countryReport: Array.from(countryMap.entries()).map(([name, v]) => ({ name, projects: v.projects })),
    });
  });
}
