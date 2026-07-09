import { prisma } from "@/lib/prisma";
import { ok, created, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";

export async function GET(req: Request) {
  return handle(async () => {
    await requireUser();
    const projectId = new URL(req.url).searchParams.get("projectId");
    const entities = await prisma.entity.findMany({
      where: projectId ? { projectId } : {},
      include: {
        project: { select: { id: true, name: true, code: true, color: true } },
        owner: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return ok(entities);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireCapability("entity:create");
    const body = await req.json();
    if (!body.projectId || !body.name || !body.code) {
      return fail("Project, entity name and code are required");
    }

    const dupName = await prisma.entity.findFirst({
      where: { projectId: body.projectId, name: body.name },
    });
    if (dupName) return fail("An entity with this name already exists in this project.", 409, { field: "name" });
    const dupCode = await prisma.entity.findFirst({
      where: { projectId: body.projectId, code: body.code },
    });
    if (dupCode) return fail("An entity with this code already exists in this project.", 409, { field: "code" });

    const entity = await prisma.entity.create({
      data: {
        projectId: body.projectId,
        name: body.name,
        code: body.code,
        country: body.country || null,
        timezone: body.timezone || null,
        currency: body.currency || null,
        language: body.language || null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        status: body.status || "ACTIVE",
        ownerId: body.ownerId || null,
        description: body.description || null,
        notes: body.notes || null,
      },
    });

    await logActivity({
      action: "CREATE",
      entityType: "ENTITY",
      entityId: entity.id,
      summary: `Created entity ${entity.name}`,
      userId: user.id,
    });

    return created(entity);
  });
}
