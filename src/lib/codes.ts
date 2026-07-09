import { prisma } from "./prisma";

// Generates the next sequential task code, e.g. TSK-1001.
// Not strictly race-safe (fine for this app scale); for high concurrency use a
// dedicated sequence table or DB sequence.
export async function nextTaskCode(): Promise<string> {
  const last = await prisma.task.findFirst({
    orderBy: { createdAt: "desc" },
    select: { code: true },
  });
  const lastNum = last?.code?.match(/TSK-(\d+)/)?.[1];
  const next = lastNum ? parseInt(lastNum, 10) + 1 : 1001;
  return `TSK-${next}`;
}

// Recalculates and persists a project's progress = completed / total * 100.
export async function recalcProjectProgress(projectId: string): Promise<number> {
  const [total, done] = await Promise.all([
    prisma.task.count({ where: { projectId } }),
    prisma.task.count({
      where: { projectId, status: { in: ["COMPLETED", "CLOSED"] } },
    }),
  ]);
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);
  await prisma.project.update({ where: { id: projectId }, data: { progress } });
  return progress;
}
