import { prisma } from "@/lib/prisma";
import { ok, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";
import { ROLES } from "@/lib/enums";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const admin = await requireCapability("user:manage");
    const { id } = await params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    for (const key of ["name", "employeeId", "department", "designation", "country", "timezone", "status", "reportingManagerId", "profilePicture"]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    if (body.role !== undefined) {
      if (!ROLES.includes(body.role)) return fail("Invalid role");
      data.role = body.role;
    }

    const user = await prisma.user.update({ where: { id }, data });
    await logActivity({ action: "UPDATE", entityType: "USER", entityId: id, summary: `Updated user ${user.name}`, userId: admin.id });
    return ok({ id: user.id, name: user.name, role: user.role, status: user.status });
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const admin = await requireCapability("user:delete");
    const { id } = await params;
    if (id === admin.id) return fail("You cannot delete your own account.", 400);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return fail("User not found", 404);
    await prisma.user.delete({ where: { id } });
    await logActivity({ action: "DELETE", entityType: "USER", entityId: id, summary: `Deleted user ${user.name}`, userId: admin.id });
    return ok({ success: true });
  });
}
