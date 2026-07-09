import { prisma } from "@/lib/prisma";
import { ok, created, fail, handle, requireUser, requireCapability, logActivity } from "@/lib/api";
import { hashPassword } from "@/lib/auth";
import { ROLES } from "@/lib/enums";

export async function GET() {
  return handle(async () => {
    await requireUser();
    const users = await prisma.user.findMany({
      select: {
        id: true, name: true, email: true, employeeId: true, department: true,
        designation: true, country: true, timezone: true, role: true, status: true,
        profilePicture: true, createdAt: true,
        reportingManager: { select: { id: true, name: true } },
        _count: { select: { assignedTasks: true } },
      },
      orderBy: { createdAt: "asc" },
    });
    return ok(users);
  });
}

// Invite / create an employee. Creates the account in INVITED status with a
// temporary password (in a real deployment an email with an accept-invite link
// would be sent via Microsoft Graph / SMTP).
export async function POST(req: Request) {
  return handle(async () => {
    const admin = await requireCapability("user:invite");
    const body = await req.json();
    if (!body.name || !body.email) return fail("Name and email are required");
    const email = String(body.email).toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return fail("A user with this email already exists.", 409);

    const role = ROLES.includes(body.role) ? body.role : "EMPLOYEE";
    const tempPassword = body.password || "password123";

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email,
        passwordHash: await hashPassword(tempPassword),
        employeeId: body.employeeId || null,
        department: body.department || null,
        designation: body.designation || null,
        country: body.country || null,
        timezone: body.timezone || null,
        role,
        status: body.status || "INVITED",
        reportingManagerId: body.reportingManagerId || null,
      },
    });

    await prisma.invitation.create({
      data: {
        email,
        role,
        token: crypto.randomUUID(),
        invitedById: admin.id,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await logActivity({
      action: "CREATE",
      entityType: "USER",
      entityId: user.id,
      summary: `Invited ${user.name} (${role})`,
      userId: admin.id,
    });

    return created({ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status });
  });
}
