import prisma from "@/lib/prisma";

export interface WBSItemInput {
  projectId: string;
  parentId?: string | null;
  name?: string;
  description?: string;
  division?: string | null;
  majorCategory?: string | null;
  mediumCategory?: string | null;
  minorCategory?: string | null;
  status?: string;
  plannedStartDate?: Date | null;
  plannedEndDate?: Date | null;
  actualStartDate?: Date | null;
  actualEndDate?: Date | null;
  assignedTo?: string[];
}

export async function generateWBSCode(projectId: string, parentId: string | null, order: number): Promise<string> {
  if (!parentId) return order.toString();

  const parent = await prisma.wBSItem.findUnique({
    where: { id: parentId },
    select: { code: true },
  });
  if (!parent) throw new Error("Parent WBS item not found");
  return `${parent.code}.${order}`;
}

export async function calculateLevel(parentId: string | null): Promise<number> {
  if (!parentId) return 0;
  const parent = await prisma.wBSItem.findUnique({
    where: { id: parentId },
    select: { level: true },
  });
  if (!parent) throw new Error("Parent WBS item not found");
  return parent.level + 1;
}

export async function getNextOrder(projectId: string, parentId: string | null): Promise<number> {
  const siblings = await prisma.wBSItem.findMany({
    where: { projectId, parentId: parentId ?? null },
    orderBy: { order: "desc" },
    take: 1,
  });
  return siblings.length > 0 ? siblings[0].order + 1 : 1;
}

export async function buildWBSTree(projectId: string) {
  const items = await prisma.wBSItem.findMany({
    where: { projectId },
    include: {
      assignees: {
        include: {
          user: { select: { id: true, name: true, email: true, department: true } },
        },
      },
    },
    orderBy: [{ level: "asc" }, { order: "asc" }],
  });

  type WBSNode = (typeof items)[0] & { children: WBSNode[] };
  const map = new Map<string, WBSNode>();
  const roots: WBSNode[] = [];

  items.forEach((item) => map.set(item.id, { ...item, children: [] }));
  items.forEach((item) => {
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId)!.children.push(map.get(item.id)!);
    } else {
      roots.push(map.get(item.id)!);
    }
  });

  return roots;
}
