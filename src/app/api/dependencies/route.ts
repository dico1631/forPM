import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { checkCircularDependency } from "@/lib/services/dependencyService";
import { hasProjectAccess } from "@/lib/rbac";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId, predecessorId, successorId, dependencyType = "FS", lagDays = 0 } = await request.json();

  const canEdit = await hasProjectAccess(projectId, user.id, "member");
  if (!canEdit) return Response.json({ error: "Forbidden" }, { status: 403 });

  if (predecessorId === successorId)
    return Response.json({ error: "자기 자신에게 의존성을 설정할 수 없습니다." }, { status: 400 });

  const isCircular = await checkCircularDependency(predecessorId, successorId);
  if (isCircular) return Response.json({ error: "순환 의존성이 발생합니다." }, { status: 400 });

  const dependency = await prisma.taskDependency.create({
    data: { projectId, predecessorId, successorId, dependencyType, lagDays },
    include: {
      predecessor: { select: { id: true, code: true, name: true, status: true } },
      successor: { select: { id: true, code: true, name: true, status: true } },
    },
  });

  return Response.json({ dependency }, { status: 201 });
}
