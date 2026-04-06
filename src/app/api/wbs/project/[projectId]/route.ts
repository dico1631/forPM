import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildWBSTree } from "@/lib/services/wbsService";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/wbs/project/[projectId]">) {
  const { projectId } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const tree = await buildWBSTree(projectId);
  return Response.json({ tree });
}
