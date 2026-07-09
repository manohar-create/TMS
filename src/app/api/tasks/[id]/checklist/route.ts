import { prisma } from "@/lib/prisma";
import { created, fail, handle, requireUser } from "@/lib/api";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireUser();
    const { id } = await params;
    const { title } = await req.json();
    if (!title?.trim()) return fail("Checklist item title is required");
    const count = await prisma.checklistItem.count({ where: { taskId: id } });
    const item = await prisma.checklistItem.create({
      data: { taskId: id, title: title.trim(), position: count },
    });
    return created(item);
  });
}
