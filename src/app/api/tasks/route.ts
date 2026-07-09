import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, created, fail, handle, requireUser, requireCapability, logActivity, notify } from "@/lib/api";
import { toJSON } from "@/lib/utils";
import { taskVisibilityWhere } from "@/lib/scope";
import { nextTaskCode, recalcProjectProgress } from "@/lib/codes";

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const url = new URL(req.url);
    const scope = await taskVisibilityWhere(user);

    const filters: Prisma.TaskWhereInput = { ...scope };
    const and: Prisma.TaskWhereInput[] = [];

    const projectId = url.searchParams.get("projectId");
    const entityId = url.searchParams.get("entityId");
    const teamId = url.searchParams.get("teamId");
    const status = url.searchParams.get("status");
    const priority = url.searchParams.get("priority");
    const assigneeId = url.searchParams.get("assigneeId");
    const q = url.searchParams.get("q");
    const view = url.searchParams.get("view"); // mine | overdue | today | completed

    if (projectId) and.push({ projectId });
    if (entityId) and.push({ entityId });
    if (teamId) and.push({ teamId });
    if (status) and.push({ status });
    if (priority) and.push({ priority });
    if (assigneeId) and.push({ assigneeId });
    if (q) and.push({ OR: [{ title: { contains: q } }, { code: { contains: q } }] });

    if (view === "mine") and.push({ assigneeId: user.id });
    if (view === "completed") and.push({ status: { in: ["COMPLETED", "CLOSED"] } });
    if (view === "today") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      and.push({ dueDate: { gte: start, lte: end } });
    }
    if (view === "overdue") {
      and.push({ dueDate: { lt: new Date() }, status: { notIn: ["COMPLETED", "CLOSED", "CANCELLED"] } });
    }

    if (and.length) filters.AND = and;

    const tasks = await prisma.task.findMany({
      where: filters,
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        entity: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, profilePicture: true } },
        team: { select: { id: true, name: true, color: true } },
        _count: { select: { comments: true, checklist: true, subtasks: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      take: 500,
    });
    return ok(tasks);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireCapability("task:create");
    const body = await req.json();
    if (!body.title) return fail("Task title is required");

    const task = await prisma.task.create({
      data: {
        code: await nextTaskCode(),
        title: body.title,
        description: body.description || null,
        projectId: body.projectId || null,
        entityId: body.entityId || null,
        module: body.module || null,
        sprint: body.sprint || null,
        type: body.type || "TASK",
        parentTaskId: body.parentTaskId || null,
        assigneeId: body.assigneeId || null,
        reporterId: body.reporterId || user.id,
        createdById: user.id,
        teamId: body.teamId || null,
        visibility: body.visibility || (body.teamId ? "TEAM" : "PROJECT"),
        startDate: body.startDate ? new Date(body.startDate) : null,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        estimatedHours: body.estimatedHours != null ? Number(body.estimatedHours) : null,
        priority: body.priority || "MEDIUM",
        status: body.status || (body.assigneeId ? "ASSIGNED" : "NEW"),
        source: body.source || "MANUAL",
        tags: toJSON(body.tags),
        completion: body.completion ?? 0,
        approvalRequired: !!body.approvalRequired,
        approvalStatus: body.approvalRequired ? "PENDING" : null,
        reminderAt: body.reminderAt ? new Date(body.reminderAt) : null,
        recurring: body.recurring || "NONE",
      },
    });

    if (body.projectId) await recalcProjectProgress(body.projectId);

    await logActivity({
      action: "CREATE",
      entityType: "TASK",
      entityId: task.id,
      taskId: task.id,
      summary: `Created task ${task.code}: ${task.title}`,
      userId: user.id,
    });

    if (task.assigneeId && task.assigneeId !== user.id) {
      await notify({
        userId: task.assigneeId,
        type: "TASK_ASSIGNED",
        title: "New task assigned",
        body: `${task.code}: ${task.title}`,
        link: `/tasks/${task.id}`,
      });
    }

    return created(task);
  });
}
