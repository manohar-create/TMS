import { prisma } from "@/lib/prisma";
import { ok, created, fail, handle, requireUser } from "@/lib/api";
import { nextTaskCode } from "@/lib/codes";
import { logActivity } from "@/lib/api";

export async function GET() {
  return handle(async () => {
    await requireUser();
    const items = await prisma.emailInbox.findMany({ orderBy: { createdAt: "desc" } });
    return ok(items);
  });
}

// Actions: convert a suggested email/Teams message into a task, or ignore it.
// Also supports simulating a new inbound message (for demo of the integration).
export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const body = await req.json();

    if (body.action === "simulate") {
      const templates = [
        {
          subject: "Please prepare the migration plan by Friday",
          sender: "client@acme.com",
          source: "OUTLOOK",
          detected: { keywords: ["Please", "Deadline"], suggestedModule: "Data Migration" },
        },
        {
          subject: "Can you follow up on the pending approvals? Need by Monday",
          sender: "lead@delivery.com",
          source: "TEAMS",
          detected: { keywords: ["Can you", "Follow up", "Need by"] },
        },
      ];
      const t = templates[Math.floor(Math.random() * templates.length)];
      const item = await prisma.emailInbox.create({
        data: {
          subject: t.subject,
          sender: t.sender,
          source: t.source,
          detected: JSON.stringify(t.detected),
          status: "SUGGESTED",
        },
      });
      return created(item);
    }

    if (!body.id) return fail("Inbox item id required");
    const item = await prisma.emailInbox.findUnique({ where: { id: body.id } });
    if (!item) return fail("Inbox item not found", 404);

    if (body.action === "ignore") {
      await prisma.emailInbox.update({ where: { id: body.id }, data: { status: "IGNORED" } });
      return ok({ success: true });
    }

    if (body.action === "convert") {
      const task = await prisma.task.create({
        data: {
          code: await nextTaskCode(),
          title: item.subject,
          description: item.body || `Auto-created from ${item.source} message from ${item.sender}.`,
          projectId: body.projectId || null,
          assigneeId: body.assigneeId || null,
          reporterId: user.id,
          createdById: user.id,
          priority: body.priority || "MEDIUM",
          status: body.assigneeId ? "ASSIGNED" : "NEW",
          source: item.source === "TEAMS" ? "TEAMS" : "EMAIL",
          dueDate: body.dueDate ? new Date(body.dueDate) : null,
          linkedEmailId: item.source === "OUTLOOK" ? item.id : null,
          linkedTeamsMsg: item.source === "TEAMS" ? item.id : null,
        },
      });
      await prisma.emailInbox.update({ where: { id: body.id }, data: { status: "CONVERTED", createdTaskId: task.id } });
      await logActivity({
        action: "CREATE",
        entityType: "TASK",
        entityId: task.id,
        taskId: task.id,
        summary: `Created task ${task.code} from ${item.source} message`,
        userId: user.id,
      });
      return created(task);
    }

    return fail("Unknown action");
  });
}
