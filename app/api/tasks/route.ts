import { NextResponse } from "next/server";
import { assertUniqueTask, tasks } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  const assignee = searchParams.get("assignee");
  const status = searchParams.get("status");

  const filteredTasks = tasks.filter((task) => {
    return (
      (!projectId || task.projectId === projectId) &&
      (!assignee || task.assignee.toLowerCase() === assignee.toLowerCase()) &&
      (!status || task.status === status)
    );
  });

  return NextResponse.json({
    data: filteredTasks,
    meta: {
      total: filteredTasks.length
    }
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const title = String(body.title ?? "");
  const projectId = String(body.projectId ?? "");

  try {
    assertUniqueTask(title, projectId);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Duplicate task."
      },
      { status: 409 }
    );
  }

  const task = {
    id: `TASK-${Date.now()}`,
    title,
    description: body.description ?? "",
    projectId,
    entityId: body.entityId,
    module: body.module ?? "",
    sprint: body.sprint ?? "",
    type: body.type ?? "Task",
    milestone: body.milestone ?? "",
    parentTask: body.parentTask,
    assignee: body.assignee ?? "",
    reporter: body.reporter ?? "",
    createdBy: body.createdBy ?? "",
    startDate: body.startDate ?? "",
    dueDate: body.dueDate ?? "",
    estimatedHours: Number(body.estimatedHours ?? 0),
    actualHours: 0,
    priority: body.priority ?? "Medium",
    status: body.status ?? "New",
    source: body.source ?? "Manual",
    tags: body.tags ?? [],
    completion: 0,
    approvalRequired: Boolean(body.approvalRequired),
    recurring: Boolean(body.recurring),
    teamTask: Boolean(body.teamTask),
    checklist: body.checklist ?? [],
    dependencies: body.dependencies ?? [],
    comments: 0,
    attachments: 0
  };

  return NextResponse.json({ data: task }, { status: 201 });
}
