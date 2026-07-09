import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { getSession } from "./auth";
import type { Capability } from "./rbac";
import { can } from "./rbac";

export function ok<T>(data: T, init?: number) {
  return NextResponse.json({ data }, { status: init ?? 200 });
}

export function created<T>(data: T) {
  return NextResponse.json({ data }, { status: 201 });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

// Ensures there is a valid session; returns the user record or throws a Response.
export async function requireUser() {
  const session = await getSession();
  if (!session) {
    throw fail("Unauthorized", 401);
  }
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user) {
    throw fail("Unauthorized", 401);
  }
  return user;
}

export async function requireCapability(capability: Capability) {
  const user = await requireUser();
  if (!can(user.role, capability)) {
    throw fail("Forbidden: insufficient permissions", 403);
  }
  return user;
}

// Wraps a route handler so thrown Response objects are returned and unexpected
// errors become a 500 with a message.
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof Response) return err;
    // Handle Prisma unique-constraint violations with a friendly message.
    const anyErr = err as { code?: string; meta?: { target?: string[] } };
    if (anyErr?.code === "P2002") {
      const field = anyErr.meta?.target?.join(", ") ?? "value";
      return fail(`A record with this ${field} already exists.`, 409);
    }
    console.error("API error:", err);
    return fail("Internal server error", 500);
  }
}

export async function logActivity(params: {
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  oldValue?: string | null;
  newValue?: string | null;
  userId?: string;
  taskId?: string;
  ipAddress?: string;
}) {
  try {
    await prisma.activity.create({ data: params });
  } catch (e) {
    console.error("Failed to log activity", e);
  }
}

export async function notify(params: {
  userId: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
}) {
  try {
    if (!params.userId) return;
    await prisma.notification.create({ data: params });
  } catch (e) {
    console.error("Failed to create notification", e);
  }
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
