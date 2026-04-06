import prisma from "@/lib/prisma";

type ProjectRole = "owner" | "member" | "guest";

const roleHierarchy: Record<ProjectRole, number> = {
  owner: 3,
  member: 2,
  guest: 1,
};

export async function getProjectRole(projectId: string, userId: string): Promise<ProjectRole | null> {
  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  });
  return (member?.role as ProjectRole) ?? null;
}

export async function hasProjectAccess(projectId: string, userId: string, minRole: ProjectRole): Promise<boolean> {
  const role = await getProjectRole(projectId, userId);
  if (!role) return false;
  return roleHierarchy[role] >= roleHierarchy[minRole];
}

export async function requireProjectAccess(projectId: string, userId: string, minRole: ProjectRole): Promise<void> {
  const hasAccess = await hasProjectAccess(projectId, userId, minRole);
  if (!hasAccess) {
    throw new Error("Forbidden");
  }
}
