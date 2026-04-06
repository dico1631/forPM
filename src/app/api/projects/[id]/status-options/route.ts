import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { hasProjectAccess } from "@/lib/rbac";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/projects/[id]/status-options">) {
  const { id: projectId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const options = await prisma.projectStatusOption.findMany({
    where: { projectId },
    orderBy: { order: "asc" },
  });
  return Response.json({ options });
}

export async function POST(request: NextRequest, ctx: RouteContext<"/api/projects/[id]/status-options">) {
  const { id: projectId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const canManage = await hasProjectAccess(projectId, user.id, "owner");
  if (!canManage) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { name, color, order } = await request.json();
  const option = await prisma.projectStatusOption.create({
    data: { projectId, name, color, order: order ?? 0 },
  });
  return Response.json({ option }, { status: 201 });
}

export async function DELETE(request: NextRequest, ctx: RouteContext<"/api/projects/[id]/status-options">) {
  const { id: projectId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const canManage = await hasProjectAccess(projectId, user.id, "owner");
  if (!canManage) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { optionId } = await request.json();
  await prisma.projectStatusOption.delete({ where: { id: optionId } });
  return Response.json({ success: true });
}
