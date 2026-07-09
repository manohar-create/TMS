import { prisma } from "@/lib/prisma";
import { hashPassword, createToken, setSessionCookie } from "@/lib/auth";
import { fail, ok, handle } from "@/lib/api";
import type { Role } from "@/lib/enums";

// Self-service registration. The very first user to register becomes the
// SUPER_ADMIN; all subsequent self-registrations default to EMPLOYEE.
export async function POST(req: Request) {
  return handle(async () => {
    const { name, email, password } = await req.json();
    if (!name || !email || !password) {
      return fail("Name, email and password are required");
    }
    if (String(password).length < 6) {
      return fail("Password must be at least 6 characters");
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) return fail("An account with this email already exists", 409);

    const userCount = await prisma.user.count();
    const role: Role = userCount === 0 ? "SUPER_ADMIN" : "EMPLOYEE";

    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash: await hashPassword(password),
        role,
        status: "ACTIVE",
      },
    });

    const token = await createToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    });
    await setSessionCookie(token);

    return ok({ id: user.id, name: user.name, email: user.email, role: user.role });
  });
}
