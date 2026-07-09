import { prisma } from "@/lib/prisma";
import { ok, handle, requireUser } from "@/lib/api";
import { parseJSON, toJSON } from "@/lib/utils";

// Persists per-user settings (dashboard widgets, language, notification prefs).
export async function GET() {
  return handle(async () => {
    const user = await requireUser();
    return ok(parseJSON(user.settings, {}));
  });
}

export async function PATCH(req: Request) {
  return handle(async () => {
    const user = await requireUser();
    const body = await req.json();
    const current = parseJSON<Record<string, unknown>>(user.settings, {});
    const merged = { ...current, ...body };
    await prisma.user.update({ where: { id: user.id }, data: { settings: toJSON(merged) } });
    return ok(merged);
  });
}
