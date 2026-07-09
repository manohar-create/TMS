import { prisma } from "@/lib/prisma";
import { ok, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";
import { toJSON } from "@/lib/utils";
import { recalcProjectProgress } from "@/lib/codes";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireUser();
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        manager: { select: { id: true, name: true, profilePicture: true } },
        members: { include: { user: { select: { id: true, name: true, email: true, role: true, profilePicture: true } } } },
        entities: { include: { _count: { select: { tasks: true } } } },
        milestones: true,
        _count: { select: { tasks: true } },
      },
    });
    if (!project) return fail("Project not found", 404);
    await recalcProjectProgress(id);
    const fresh = await prisma.project.findUnique({ where: { id }, select: { progress: true } });
    return ok({ ...project, progress: fresh?.progress ?? project.progress });
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("project:edit");
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return fail("Project not found", 404);

    if (body.name && body.name !== existing.name) {
      const dup = await prisma.project.findUnique({ where: { name: body.name } });
      if (dup) return fail("A project with this name already exists.", 409, { field: "name" });
    }
    if (body.code && body.code !== existing.code) {
      const dup = await prisma.project.findUnique({ where: { code: body.code } });
      if (dup) return fail("A project with this code already exists.", 409, { field: "code" });
    }

    const data: Record<string, unknown> = {};
    for (const key of [
      "name", "code", "customerName", "client", "country", "state", "city",
      "managerId", "status", "type", "priority", "currency", "description",
      "color", "logo", "notes",
    ]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.budget !== undefined) data.budget = body.budget != null ? Number(body.budget) : null;
    if (body.startDate !== undefined) data.startDate = body.startDate ? new Date(body.startDate) : null;
    if (body.endDate !== undefined) data.endDate = body.endDate ? new Date(body.endDate) : null;
    if (body.modules !== undefined) data.modules = toJSON(body.modules);
    if (body.departments !== undefined) data.departments = toJSON(body.departments);
    if (body.tags !== undefined) data.tags = toJSON(body.tags);

    const updated = await prisma.project.update({ where: { id }, data });

    await logActivity({
      action: "UPDATE",
      entityType: "PROJECT",
      entityId: id,
      summary: `Updated project ${updated.name}`,
      userId: user.id,
    });

    return ok(updated);
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("project:delete");
    const { id } = await params;
    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) return fail("Project not found", 404);
    await prisma.project.delete({ where: { id } });
    await logActivity({
      action: "DELETE",
      entityType: "PROJECT",
      entityId: id,
      summary: `Deleted project ${project.name}`,
      userId: user.id,
    });
    return ok({ success: true });
  });
}
