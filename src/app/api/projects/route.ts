import { prisma } from "@/lib/prisma";
import { ok, created, fail, handle, requireUser, requireCapability, logActivity, notify } from "@/lib/api";
import { toJSON } from "@/lib/utils";
import { IMPLEMENTATION_TEMPLATE } from "@/lib/enums";
import { nextTaskCode } from "@/lib/codes";

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const q = url.searchParams.get("q");

    // Employees only see projects they are members of.
    const memberScope =
      user.role === "EMPLOYEE"
        ? { members: { some: { userId: user.id } } }
        : {};

    const projects = await prisma.project.findMany({
      where: {
        ...memberScope,
        ...(status ? { status } : {}),
        ...(q ? { OR: [{ name: { contains: q } }, { code: { contains: q } }] } : {}),
      },
      include: {
        manager: { select: { id: true, name: true, profilePicture: true } },
        _count: { select: { tasks: true, entities: true, members: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return ok(projects);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireCapability("project:create");
    const body = await req.json();

    if (!body.name || !body.code) {
      return fail("Project name and code are required");
    }

    // Explicit duplicate checks so we can return field-specific messages.
    const dupName = await prisma.project.findUnique({ where: { name: body.name } });
    if (dupName) return fail("A project with this name already exists.", 409, { field: "name" });
    const dupCode = await prisma.project.findUnique({ where: { code: body.code } });
    if (dupCode) return fail("A project with this code already exists.", 409, { field: "code" });

    const project = await prisma.project.create({
      data: {
        name: body.name,
        code: body.code,
        customerName: body.customerName || null,
        client: body.client || null,
        country: body.country || null,
        state: body.state || null,
        city: body.city || null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        managerId: body.managerId || user.id,
        status: body.status || "ACTIVE",
        type: body.type || "IMPLEMENTATION",
        priority: body.priority || "MEDIUM",
        budget: body.budget != null ? Number(body.budget) : null,
        currency: body.currency || "USD",
        description: body.description || null,
        color: body.color || "#6366f1",
        modules: toJSON(body.modules),
        departments: toJSON(body.departments),
        tags: toJSON(body.tags),
        notes: body.notes || null,
        createdById: user.id,
        members: {
          create: [
            ...(Array.isArray(body.memberIds)
              ? body.memberIds
                  .filter((id: string) => id !== user.id)
                  .map((id: string) => ({ userId: id }))
              : []),
            { userId: user.id },
          ],
        },
      },
    });

    // Automatic implementation-task generation (unless explicitly disabled).
    if (body.autoGenerateTasks !== false && (body.type ?? "IMPLEMENTATION") === "IMPLEMENTATION") {
      const base = project.startDate ? new Date(project.startDate) : new Date();
      for (const t of IMPLEMENTATION_TEMPLATE) {
        const due = new Date(base);
        due.setDate(due.getDate() + t.offsetDays);
        await prisma.task.create({
          data: {
            code: await nextTaskCode(),
            title: t.title,
            projectId: project.id,
            type: "TASK",
            reporterId: user.id,
            createdById: user.id,
            visibility: "PROJECT",
            dueDate: due,
            priority: "MEDIUM",
            status: "NEW",
            source: "PROJECT",
          },
        });
      }
    }

    await logActivity({
      action: "CREATE",
      entityType: "PROJECT",
      entityId: project.id,
      summary: `Created project ${project.name}`,
      userId: user.id,
    });

    if (project.managerId && project.managerId !== user.id) {
      await notify({
        userId: project.managerId,
        type: "PROJECT_UPDATED",
        title: "You were assigned as project manager",
        body: project.name,
        link: `/projects/${project.id}`,
      });
    }

    return created(project);
  });
}
