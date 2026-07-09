import { clearSessionCookie } from "@/lib/auth";
import { ok, handle } from "@/lib/api";

export async function POST() {
  return handle(async () => {
    await clearSessionCookie();
    return ok({ success: true });
  });
}
