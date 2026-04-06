import prisma from "@/lib/prisma";

export async function checkCircularDependency(predecessorId: string, successorId: string): Promise<boolean> {
  const visited = new Set<string>();
  const stack: string[] = [successorId];

  while (stack.length > 0) {
    const currentId = stack.pop()!;
    if (currentId === predecessorId) return true;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const deps = await prisma.taskDependency.findMany({
      where: { successorId: currentId },
      select: { predecessorId: true },
    });
    stack.push(...deps.map((d) => d.predecessorId));
  }
  return false;
}

export async function calculateSuccessorStartDate(
  predecessorId: string,
  dependencyType: string,
  lagDays: number,
): Promise<Date | null> {
  const predecessor = await prisma.wBSItem.findUnique({
    where: { id: predecessorId },
    select: {
      plannedStartDate: true,
      plannedEndDate: true,
      actualStartDate: true,
      actualEndDate: true,
      status: true,
    },
  });
  if (!predecessor || predecessor.status !== "완료") return null;

  const endDate = predecessor.actualEndDate ?? predecessor.plannedEndDate;
  const startDate = predecessor.actualStartDate ?? predecessor.plannedStartDate;
  const baseDate = dependencyType === "FS" || dependencyType === "FF" ? endDate : startDate;

  if (!baseDate) return null;

  const result = new Date(baseDate);
  result.setDate(result.getDate() + lagDays);
  return result;
}

export async function updateSuccessorsStartDates(itemId: string): Promise<void> {
  const successors = await prisma.taskDependency.findMany({
    where: { predecessorId: itemId },
  });

  for (const dep of successors) {
    const newStart = await calculateSuccessorStartDate(dep.predecessorId, dep.dependencyType, dep.lagDays);
    if (newStart) {
      const successor = await prisma.wBSItem.findUnique({
        where: { id: dep.successorId },
        select: { estimatedDuration: true },
      });
      const newEnd = successor?.estimatedDuration
        ? new Date(newStart.getTime() + successor.estimatedDuration * 86400000)
        : null;

      await prisma.wBSItem.update({
        where: { id: dep.successorId },
        data: {
          plannedStartDate: newStart,
          ...(newEnd && { plannedEndDate: newEnd }),
        },
      });
      await updateSuccessorsStartDates(dep.successorId);
    }
  }
}
