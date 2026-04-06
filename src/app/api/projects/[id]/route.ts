import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { hasProjectAccess } from "@/lib/rbac";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/projects/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true, department: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, department: true } },
        },
      },
      statusOptions: { orderBy: { order: "asc" } },
      _count: { select: { wbsItems: true } },
    },
  });

  if (!project) return Response.json({ error: "Not found" }, { status: 404 });

  const member = project.members.find((m) => m.userId === user.id);
  const currentUserRole = project.ownerId === user.id ? "owner" : (member?.role ?? null);

  return Response.json({ project: { ...project, currentUserRole } });
}

export async function PUT(request: NextRequest, ctx: RouteContext<"/api/projects/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const canEdit = await hasProjectAccess(id, user.id, "member");
  if (!canEdit) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const { name, description, status, startDate, endDate } = body;

  const project = await prisma.project.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(status && { status }),
      ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
      ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
    },
  });

  return Response.json({ project });
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/projects/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const canDelete = await hasProjectAccess(id, user.id, "owner");
  if (!canDelete) return Response.json({ error: "Forbidden" }, { status: 403 });

  await prisma.project.delete({ where: { id } });
  return Response.json({ success: true });
}
