import { prisma } from "@/lib/prisma";
import { ok, handle, requireCapability } from "@/lib/api";

export async function GET(req: Request) {
  return handle(async () => {
    await requireCapability("reports:view");
    const url = new URL(req.url);
    const entityType = url.searchParams.get("entityType");
    const action = url.searchParams.get("action");

    const activities = await prisma.activity.findMany({
      where: {
        ...(entityType ? { entityType } : {}),
        ...(action ? { action } : {}),
      },
      include: { user: { select: { id: true, name: true, profilePicture: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return ok(activities);
  });
}
