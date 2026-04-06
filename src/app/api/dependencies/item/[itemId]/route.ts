import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/dependencies/item/[itemId]">) {
  const { itemId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const predecessors = await prisma.taskDependency.findMany({
    where: { successorId: itemId },
    include: {
      predecessor: {
        select: { id: true, code: true, name: true, status: true, plannedStartDate: true, plannedEndDate: true },
      },
    },
  });

  const successors = await prisma.taskDependency.findMany({
    where: { predecessorId: itemId },
    include: {
      successor: {
        select: { id: true, code: true, name: true, status: true, plannedStartDate: true, plannedEndDate: true },
      },
    },
  });

  return Response.json({ predecessors, successors });
}
