import { prisma } from "@/lib/prisma";
import { ok, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireUser();
    const { id } = await params;
    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        manager: { select: { id: true, name: true, profilePicture: true } },
        members: { include: { user: { select: { id: true, name: true, profilePicture: true, designation: true, email: true } } } },
      },
    });
    if (!team) return fail("Team not found", 404);
    return ok(team);
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("team:edit");
    const { id } = await params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    for (const key of ["name", "description", "managerId", "color", "status"]) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    await prisma.team.update({ where: { id }, data });

    // Replace members if provided.
    if (Array.isArray(body.memberIds)) {
      await prisma.teamMember.deleteMany({ where: { teamId: id } });
      await prisma.teamMember.createMany({
        data: body.memberIds.map((uid: string) => ({ teamId: id, userId: uid })),
      });
    }

    const team = await prisma.team.findUnique({ where: { id }, include: { members: true } });
    await logActivity({ action: "UPDATE", entityType: "TEAM", entityId: id, summary: `Updated team ${team?.name}`, userId: user.id });
    return ok(team);
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireCapability("team:delete");
    const { id } = await params;
    const team = await prisma.team.findUnique({ where: { id } });
    if (!team) return fail("Team not found", 404);
    await prisma.team.delete({ where: { id } });
    await logActivity({ action: "DELETE", entityType: "TEAM", entityId: id, summary: `Deleted team ${team.name}`, userId: user.id });
    return ok({ success: true });
  });
}
