import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { hasProjectAccess } from "@/lib/rbac";

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/dependencies/[id]">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const dep = await prisma.taskDependency.findUnique({ where: { id } });
  if (!dep) return Response.json({ error: "Not found" }, { status: 404 });

  const canEdit = await hasProjectAccess(dep.projectId, user.id, "member");
  if (!canEdit) return Response.json({ error: "Forbidden" }, { status: 403 });

  await prisma.taskDependency.delete({ where: { id } });
  return Response.json({ success: true });
}
