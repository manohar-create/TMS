import { NextResponse } from "next/server";
import { assertUniqueProject, generateImplementationTasks, projects } from "@/lib/data";

export async function GET() {
  return NextResponse.json({
    data: projects,
    meta: {
      total: projects.length
    }
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const projectName = String(body.name ?? "");
  const projectCode = String(body.code ?? "");

  try {
    assertUniqueProject(projectName, projectCode);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Duplicate project."
      },
      { status: 409 }
    );
  }

  const project = {
    id: `prj-${Date.now()}`,
    name: projectName,
    code: projectCode,
    customerName: body.customerName ?? "",
    client: body.client ?? "",
    location: {
      country: body.country ?? "",
      state: body.state ?? "",
      city: body.city ?? ""
    },
    startDate: body.startDate ?? "",
    endDate: body.endDate ?? "",
    manager: body.manager ?? "",
    status: body.status ?? "Planning",
    type: body.type ?? "Implementation",
    priority: body.priority ?? "Medium",
    budget: Number(body.budget ?? 0),
    currency: body.currency ?? "USD",
    progress: 0,
    description: body.description ?? "",
    color: body.color ?? "#6366f1",
    modulesIncluded: body.modulesIncluded ?? [],
    departments: body.departments ?? [],
    tags: body.tags ?? [],
    visibleTo: body.visibleTo ?? [],
    permissions: body.permissions ?? ["View", "Create Tasks"],
    entities: []
  };

  return NextResponse.json(
    {
      data: project,
      generatedTasks: generateImplementationTasks(project.id, project.manager)
    },
    { status: 201 }
  );
}
