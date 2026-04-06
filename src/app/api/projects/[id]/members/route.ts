import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { hasProjectAccess } from "@/lib/rbac";

export async function POST(request: NextRequest, ctx: RouteContext<"/api/projects/[id]/members">) {
  const { id: projectId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const canManage = await hasProjectAccess(projectId, user.id, "owner");
  if (!canManage) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { userId, role = "member" } = await request.json();

  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId, userId } },
    update: { role },
    create: { projectId, userId, role },
    include: { user: { select: { id: true, name: true, email: true, department: true } } },
  });

  return Response.json({ member }, { status: 201 });
}

export async function DELETE(request: NextRequest, ctx: RouteContext<"/api/projects/[id]/members">) {
  const { id: projectId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const canManage = await hasProjectAccess(projectId, user.id, "owner");
  if (!canManage) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await request.json();

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId } },
  });

  return Response.json({ success: true });
}
