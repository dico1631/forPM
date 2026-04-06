import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    include: {
      owner: { select: { id: true, name: true, email: true, department: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, department: true } },
        },
      },
      _count: { select: { wbsItems: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // 현재 유저의 역할 정보 추가
  const projectsWithRole = projects.map((p) => {
    const member = p.members.find((m) => m.userId === user.id);
    const role = p.ownerId === user.id ? "owner" : (member?.role ?? null);
    return { ...p, currentUserRole: role };
  });

  return Response.json({ projects: projectsWithRole });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { name, description, startDate, endDate } = body;

  if (!name) return Response.json({ error: "Name is required" }, { status: 400 });

  const project = await prisma.project.create({
    data: {
      name,
      description,
      ownerId: user.id,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
    },
  });

  // owner를 멤버로 추가
  await prisma.projectMember.create({
    data: { projectId: project.id, userId: user.id, role: "owner" },
  });

  return Response.json({ project }, { status: 201 });
}
