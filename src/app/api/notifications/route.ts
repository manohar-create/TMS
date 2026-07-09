import { prisma } from "@/lib/prisma";
import { ok, handle, requireUser } from "@/lib/api";

export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    const notifs = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return ok(notifs);
  });
}

// Mark all notifications as read.
export async function PATCH() {
  return handle(async () => {
    const user = await requireUser();
    await prisma.notification.updateMany({
      where: { userId: user.id, read: false },
      data: { read: true },
    });
    return ok({ success: true });
  });
}
