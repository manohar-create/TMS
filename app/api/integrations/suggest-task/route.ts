import { NextResponse } from "next/server";
import { suggestTaskFromMessage } from "@/lib/data";
import type { TaskSource } from "@/lib/types";

const supportedSources: TaskSource[] = ["Email", "Microsoft Teams", "API"];

export async function POST(request: Request) {
  const body = await request.json();
  const source = String(body.source ?? "Email") as TaskSource;
  const content = String(body.content ?? "");

  if (!supportedSources.includes(source)) {
    return NextResponse.json(
      {
        error: "Task suggestions are currently supported for Email, Microsoft Teams, and API sources."
      },
      { status: 400 }
    );
  }

  if (!content.trim()) {
    return NextResponse.json(
      {
        error: "Content is required to suggest a task."
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    data: suggestTaskFromMessage(source, content)
  });
}
