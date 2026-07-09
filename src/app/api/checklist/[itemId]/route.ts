import { prisma } from "@/lib/prisma";
import { ok, handle, requireUser } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: Promise<{ itemId: string }> }) {
  return handle(async () => {
    await requireUser();
    const { itemId } = await params;
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (body.done !== undefined) data.done = !!body.done;
    if (body.title !== undefined) data.title = body.title;
    const item = await prisma.checklistItem.update({ where: { id: itemId }, data });
    return ok(item);
  });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ itemId: string }> }) {
  return handle(async () => {
    await requireUser();
    const { itemId } = await params;
    await prisma.checklistItem.delete({ where: { id: itemId } });
    return ok({ success: true });
  });
}
