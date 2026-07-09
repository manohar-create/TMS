import { prisma } from "@/lib/prisma";
import { ok, created, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const scope =
      user.role === "SUPER_ADMIN" || user.role === "MANAGER"
        ? {}
        : { OR: [{ managerId: user.id }, { members: { some: { userId: user.id } } }] };
    const teams = await prisma.team.findMany({
      where: scope,
      include: {
        manager: { select: { id: true, name: true, profilePicture: true } },
        members: { include: { user: { select: { id: true, name: true, profilePicture: true, designation: true } } } },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return ok(teams);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireCapability("team:create");
    const body = await req.json();
    if (!body.name) return fail("Team name is required");
    const dup = await prisma.team.findUnique({ where: { name: body.name } });
    if (dup) return fail("A team with this name already exists.", 409);

    const team = await prisma.team.create({
      data: {
        name: body.name,
        description: body.description || null,
        managerId: body.managerId || user.id,
        color: body.color || "#0ea5e9",
        status: body.status || "ACTIVE",
        members: {
          create: (Array.isArray(body.memberIds) ? body.memberIds : []).map((uid: string) => ({ userId: uid })),
        },
      },
    });
    await logActivity({ action: "CREATE", entityType: "TEAM", entityId: team.id, summary: `Created team ${team.name}`, userId: user.id });
    return created(team);
  });
}
