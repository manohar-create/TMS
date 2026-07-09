import { prisma } from "@/lib/prisma";
import { ok, handle, requireUser } from "@/lib/api";

export async function GET(req: Request) {
  return handle(async () => {
    await requireUser();
    const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
    if (!q) return ok([]);

    const contains = { contains: q };

    const [projects, tasks, users, entities] = await Promise.all([
      prisma.project.findMany({
        where: { OR: [{ name: contains }, { code: contains }, { customerName: contains }, { country: contains }] },
        take: 5,
      }),
      prisma.task.findMany({
        where: { OR: [{ title: contains }, { code: contains }] },
        take: 6,
        include: { project: { select: { name: true } } },
      }),
      prisma.user.findMany({
        where: { OR: [{ name: contains }, { email: contains }, { department: contains }] },
        take: 5,
      }),
      prisma.entity.findMany({
        where: { OR: [{ name: contains }, { code: contains }, { country: contains }] },
        take: 5,
        include: { project: { select: { name: true } } },
      }),
    ]);

    const results = [
      ...projects.map((p) => ({
        type: "project" as const,
        id: p.id,
        title: p.name,
        subtitle: `${p.code}${p.customerName ? " · " + p.customerName : ""}`,
        href: `/projects/${p.id}`,
      })),
      ...tasks.map((t) => ({
        type: "task" as const,
        id: t.id,
        title: t.title,
        subtitle: `${t.code}${t.project ? " · " + t.project.name : ""}`,
        href: `/tasks/${t.id}`,
      })),
      ...entities.map((e) => ({
        type: "entity" as const,
        id: e.id,
        title: e.name,
        subtitle: `${e.code}${e.project ? " · " + e.project.name : ""}`,
        href: `/entities/${e.id}`,
      })),
      ...users.map((u) => ({
        type: "employee" as const,
        id: u.id,
        title: u.name,
        subtitle: `${u.designation ?? ""}${u.department ? " · " + u.department : ""}`,
        href: `/employees`,
      })),
    ];

    return ok(results);
  });
}
