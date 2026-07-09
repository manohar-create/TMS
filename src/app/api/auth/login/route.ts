import { prisma } from "@/lib/prisma";
import { verifyPassword, createToken, setSessionCookie } from "@/lib/auth";
import { fail, ok, handle, logActivity, clientIp } from "@/lib/api";
import type { Role } from "@/lib/enums";

export async function POST(req: Request) {
  return handle(async () => {
    const { email, password } = await req.json();
    if (!email || !password) return fail("Email and password are required");

    const user = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase().trim() },
    });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return fail("Invalid email or password", 401);
    }
    if (user.status === "INACTIVE") {
      return fail("Your account is inactive. Contact your administrator.", 403);
    }

    const token = await createToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    });
    await setSessionCookie(token);
    await logActivity({
      action: "LOGIN",
      entityType: "USER",
      entityId: user.id,
      summary: `${user.name} logged in`,
      userId: user.id,
      ipAddress: clientIp(req),
    });

    return ok({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });
}
