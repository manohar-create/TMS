import { prisma } from "@/lib/prisma";
import { ok, fail, handle, requireUser, requireCapability, logActivity, notify } from "@/lib/api";
import { toJSON } from "@/lib/utils";
import { recalcProjectProgress } from "@/lib/codes";
import { labelize } from "@/lib/enums";

const userSel = { select: { id: true, name: true, email: true, profilePicture: true, role: true } };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireUser();
    const { id } = await params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        entity: { select: { id: true, name: true } },
        team: { select: { id: true, name: true, color: true } },
        milestone: { select: { id: true, name: true } },
        assignee: userSel,
        reporter: userSel,
        createdBy: userSel,
        parentTask: { select: { id: true, code: true, title: true } },
        subtasks: { select: { id: true, code: true, title: true, status: true } },
        comments: { include: { user: userSel }, orderBy: { createdAt: "asc" } },
        checklist: { orderBy: { position: "asc" } },
        attachments: true,
        activities: { include: { user: userSel }, orderBy: { createdAt: "desc" }, take: 50 },
        timeLogs: { include: { user: userSel }, orderBy: { createdAt: "desc" } },
        dependencies: { include: { dependsOn: { select: { id: true, code: true, title: true, status: true } } } },
      },
    });
    if (!task) return fail("Task not found", 404);
    return ok(task);
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser();
    const { id } = await params;
    const body = await req.json();
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) return fail("Task not found", 404);

    const data: Record<string, unknown> = {};
    for (const key of [
      "title", "description", "projectId", "entityId", "module", "sprint",
      "type", "assigneeId", "reporterId", "teamId", "visibility", "priority",
      "status", "source", "recurring",
    ]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.startDate !== undefined) data.startDate = body.startDate ? new Date(body.startDate) : null;
    if (body.dueDate !== undefined) data.dueDate = body.dueDate ? new Date(body.dueDate) : null;
    if (body.reminderAt !== undefined) data.reminderAt = body.reminderAt ? new Date(body.reminderAt) : null;
    if (body.estimatedHours !== undefined) data.estimatedHours = body.estimatedHours != null ? Number(body.estimatedHours) : null;
    if (body.actualHours !== undefined) data.actualHours = body.actualHours != null ? Number(body.actualHours) : null;
    if (body.completion !== undefined) data.completion = Number(body.completion);
    if (body.tags !== undefined) data.tags = toJSON(body.tags);
    if (body.approvalRequired !== undefined) {
      data.approvalRequired = !!body.approvalRequired;
      if (body.approvalRequired && !existing.approvalStatus) data.approvalStatus = "PENDING";
    }

    // Approval action (approve / reject) — restricted capability.
    if (body.approvalStatus && ["APPROVED", "REJECTED"].includes(body.approvalStatus)) {
      await requireCapability("task:approve");
      data.approvalStatus = body.approvalStatus;
    }

    // Auto-complete tidy-ups.
    if (data.status === "COMPLETED" && body.completion === undefined) data.completion = 100;
    if (data.completion === 100 && !data.status && !["COMPLETED", "CLOSED"].includes(existing.status)) {
      data.status = "COMPLETED";
    }

    const updated = await prisma.task.update({ where: { id }, data });

    // Recalculate progress for affected project(s).
    if (updated.projectId) await recalcProjectProgress(updated.projectId);
    if (existing.projectId && existing.projectId !== updated.projectId) {
      await recalcProjectProgress(existing.projectId);
    }

    // Activity + notifications on meaningful changes.
    if (body.status && body.status !== existing.status) {
      await logActivity({
        action: "STATUS_CHANGE",
        entityType: "TASK",
        entityId: id,
        taskId: id,
        summary: `Status changed to ${labelize(body.status)}`,
        oldValue: existing.status,
        newValue: body.status,
        userId: user.id,
      });
      if (existing.reporterId && existing.reporterId !== user.id && ["COMPLETED", "CLOSED"].includes(body.status)) {
        await notify({
          userId: existing.reporterId,
          type: "COMPLETED",
          title: "Task completed",
          body: `${existing.code}: ${existing.title}`,
          link: `/tasks/${id}`,
        });
      }
    } else {
      await logActivity({
        action: "UPDATE",
        entityType: "TASK",
        entityId: id,
        taskId: id,
        summary: `Updated task ${existing.code}`,
        userId: user.id,
      });
    }

    if (body.assigneeId && body.assigneeId !== existing.assigneeId && body.assigneeId !== user.id) {
      await notify({
        userId: body.assigneeId,
        type: "TASK_ASSIGNED",
        title: "Task assigned to you",
        body: `${existing.code}: ${existing.title}`,
        link: `/tasks/${id}`,
      });
    }

    return ok(updated);
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("task:delete");
    const { id } = await params;
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return fail("Task not found", 404);
    await prisma.task.delete({ where: { id } });
    if (task.projectId) await recalcProjectProgress(task.projectId);
    await logActivity({
      action: "DELETE",
      entityType: "TASK",
      entityId: id,
      summary: `Deleted task ${task.code}`,
      userId: user.id,
    });
    return ok({ success: true });
  });
}
