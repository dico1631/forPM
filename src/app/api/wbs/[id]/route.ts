import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { hasProjectAccess } from "@/lib/rbac";
import { updateSuccessorsStartDates } from "@/lib/services/dependencyService";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/wbs/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const item = await prisma.wBSItem.findUnique({
    where: { id },
    include: {
      assignees: { include: { user: { select: { id: true, name: true, email: true, department: true } } } },
      predecessors: { include: { predecessor: { select: { id: true, code: true, name: true, status: true } } } },
      successors: { include: { successor: { select: { id: true, code: true, name: true, status: true } } } },
      children: { orderBy: { order: "asc" } },
    },
  });

  if (!item) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ item });
}

export async function PUT(request: NextRequest, ctx: RouteContext<"/api/wbs/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const item = await prisma.wBSItem.findUnique({ where: { id } });
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });

  const canEdit = await hasProjectAccess(item.projectId, user.id, "member");
  if (!canEdit) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const {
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

  // 담당자 업데이트
  if (assignedTo !== undefined) {
    await prisma.wBSItemAssignee.deleteMany({ where: { wbsItemId: id } });
    if (assignedTo.length > 0) {
      await prisma.wBSItemAssignee.createMany({
        data: assignedTo.map((userId: string) => ({ wbsItemId: id, userId })),
      });
    }
  }

  const updated = await prisma.wBSItem.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(division !== undefined && { division }),
      ...(majorCategory !== undefined && { majorCategory }),
      ...(mediumCategory !== undefined && { mediumCategory }),
      ...(minorCategory !== undefined && { minorCategory }),
      ...(status !== undefined && { status }),
      ...(plannedStartDate !== undefined && { plannedStartDate: plannedStartDate ? new Date(plannedStartDate) : null }),
      ...(plannedEndDate !== undefined && { plannedEndDate: plannedEndDate ? new Date(plannedEndDate) : null }),
      ...(actualStartDate !== undefined && { actualStartDate: actualStartDate ? new Date(actualStartDate) : null }),
      ...(actualEndDate !== undefined && { actualEndDate: actualEndDate ? new Date(actualEndDate) : null }),
    },
    include: {
      assignees: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  });

  // 날짜 변경 시 후행 작업 업데이트
  if (plannedStartDate !== undefined || plannedEndDate !== undefined) {
    await updateSuccessorsStartDates(id);
  }

  return Response.json({ item: updated });
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/wbs/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const item = await prisma.wBSItem.findUnique({ where: { id } });
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });

  const canEdit = await hasProjectAccess(item.projectId, user.id, "member");
  if (!canEdit) return Response.json({ error: "Forbidden" }, { status: 403 });

  await prisma.wBSItem.delete({ where: { id } });
  return Response.json({ success: true });
}
