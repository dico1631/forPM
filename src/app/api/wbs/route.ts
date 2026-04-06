import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { generateWBSCode, calculateLevel, getNextOrder } from "@/lib/services/wbsService";
import { hasProjectAccess } from "@/lib/rbac";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const {
    projectId,
    parentId,
    name,
    description,
    division,
    majorCategory,
    mediumCategory,
    minorCategory,
    status,
    plannedStartDate,
    plannedEndDate,
    actualStartDate,
    actualEndDate,
    assignedTo,
  } = body;

  const canEdit = await hasProjectAccess(projectId, user.id, "member");
  if (!canEdit) return Response.json({ error: "Forbidden" }, { status: 403 });

  const order = await getNextOrder(projectId, parentId ?? null);
  const level = await calculateLevel(parentId ?? null);
  const code = await generateWBSCode(projectId, parentId ?? null, order);

  const item = await prisma.wBSItem.create({
    data: {
      projectId,
      parentId: parentId ?? null,
      code,
      name,
      description,
      level,
      order,
      division: division ?? "과업",
      majorCategory: majorCategory ?? "",
      mediumCategory,
      minorCategory,
      status: status ?? "진행예정",
      plannedStartDate: plannedStartDate ? new Date(plannedStartDate) : null,
      plannedEndDate: plannedEndDate ? new Date(plannedEndDate) : null,
      actualStartDate: actualStartDate ? new Date(actualStartDate) : null,
      actualEndDate: actualEndDate ? new Date(actualEndDate) : null,
      assignees: assignedTo?.length ? { create: assignedTo.map((userId: string) => ({ userId })) } : undefined,
    },
    include: {
      assignees: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  });

  return Response.json({ item }, { status: 201 });
}
