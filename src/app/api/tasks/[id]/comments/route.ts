import { prisma } from "@/lib/prisma";
import { created, fail, handle, requireUser, logActivity, notify } from "@/lib/api";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser();
    const { id } = await params;
    const { body } = await req.json();
    if (!body?.trim()) return fail("Comment cannot be empty");

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return fail("Task not found", 404);

    const comment = await prisma.comment.create({
      data: { taskId: id, userId: user.id, body: body.trim() },
      include: { user: { select: { id: true, name: true, profilePicture: true, role: true } } },
    });

    await logActivity({
      action: "COMMENT",
      entityType: "TASK",
      entityId: id,
      taskId: id,
      summary: `${user.name} commented`,
      userId: user.id,
    });

    // Notify assignee & reporter (except the commenter).
    for (const uid of [task.assigneeId, task.reporterId]) {
      if (uid && uid !== user.id) {
        await notify({
          userId: uid,
          type: "COMMENT",
          title: "New comment",
          body: `${user.name} commented on ${task.code}`,
          link: `/tasks/${id}`,
        });
      }
    }

    return created(comment);
  });
}
