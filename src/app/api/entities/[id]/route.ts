import { prisma } from "@/lib/prisma";
import { ok, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireUser();
    const { id } = await params;
    const entity = await prisma.entity.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        owner: { select: { id: true, name: true } },
        tasks: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });
    if (!entity) return fail("Entity not found", 404);
    return ok(entity);
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("entity:edit");
    const { id } = await params;
    const body = await req.json();
    const existing = await prisma.entity.findUnique({ where: { id } });
    if (!existing) return fail("Entity not found", 404);

    if (body.name && body.name !== existing.name) {
      const dup = await prisma.entity.findFirst({ where: { projectId: existing.projectId, name: body.name } });
      if (dup) return fail("An entity with this name already exists in this project.", 409, { field: "name" });
    }
    if (body.code && body.code !== existing.code) {
      const dup = await prisma.entity.findFirst({ where: { projectId: existing.projectId, code: body.code } });
      if (dup) return fail("An entity with this code already exists in this project.", 409, { field: "code" });
    }

    const data: Record<string, unknown> = {};
    for (const key of ["name", "code", "country", "timezone", "currency", "language", "status", "ownerId", "description", "notes"]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.startDate !== undefined) data.startDate = body.startDate ? new Date(body.startDate) : null;
    if (body.endDate !== undefined) data.endDate = body.endDate ? new Date(body.endDate) : null;

    const updated = await prisma.entity.update({ where: { id }, data });
    await logActivity({ action: "UPDATE", entityType: "ENTITY", entityId: id, summary: `Updated entity ${updated.name}`, userId: user.id });
    return ok(updated);
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("entity:delete");
    const { id } = await params;
    const entity = await prisma.entity.findUnique({ where: { id } });
    if (!entity) return fail("Entity not found", 404);
    await prisma.entity.delete({ where: { id } });
    await logActivity({ action: "DELETE", entityType: "ENTITY", entityId: id, summary: `Deleted entity ${entity.name}`, userId: user.id });
    return ok({ success: true });
  });
}
