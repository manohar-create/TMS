import { getCurrentUser } from "@/lib/auth";
import { ok, fail, handle } from "@/lib/api";
import { parseJSON } from "@/lib/utils";

export async function GET() {
  return handle(async () => {
    const user = await getCurrentUser();
    if (!user) return fail("Unauthorized", 401);
    return ok({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      designation: user.designation,
      profilePicture: user.profilePicture,
      settings: parseJSON(user.settings, {}),
    });
  });
}
