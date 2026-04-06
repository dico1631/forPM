"use client";

import { useRouter } from "next/navigation";
import { useProjects, useDeleteProject } from "@/hooks/useProjects";
import { useAuthStore } from "@/stores/authStore";
import { useUIStore } from "@/stores/uiStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlusIcon, MoreHorizontalIcon, LogOutIcon } from "lucide-react";
import ProjectForm from "@/components/ProjectForm";
import AuthInitializer from "@/components/AuthInitializer";

const statusLabel: Record<string, string> = {
  active: "진행중",
  completed: "완료",
  archived: "보관",
};

const statusVariant: Record<string, "default" | "secondary" | "outline"> = {
  active: "default",
  completed: "secondary",
  archived: "outline",
};

export default function ProjectListPage() {
  const router = useRouter();
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const { user, logout } = useAuthStore();
  const { openProjectFormModal, closeProjectFormModal, isProjectFormModalOpen, selectedProjectId } = useUIStore();

  return (
    <div className="min-h-screen bg-background">
      <AuthInitializer />
      {/* 헤더 */}
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">WBS 관리 시스템</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{user?.email}</span>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOutIcon className="w-4 h-4 mr-1" /> 로그아웃
          </Button>
        </div>
      </header>

      <main className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">프로젝트 목록</h2>
          <Button onClick={() => openProjectFormModal()}>
            <PlusIcon className="w-4 h-4 mr-1" /> 새 프로젝트
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>프로젝트명</TableHead>
                  <TableHead>설명</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>내 역할</TableHead>
                  <TableHead>WBS 항목</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      불러오는 중...
                    </TableCell>
                  </TableRow>
                ) : projects?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      프로젝트가 없습니다.
                    </TableCell>
                  </TableRow>
                ) : (
                  projects?.map((project: any) => (
                    <TableRow
                      key={project.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => router.push(`/projects/${project.id}`)}
                    >
                      <TableCell className="font-medium">{project.name}</TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">
                        {project.description ?? "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[project.status] ?? "outline"}>
                          {statusLabel[project.status] ?? project.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {project.currentUserRole ? (
                          <Badge variant="outline">{project.currentUserRole}</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>{project._count?.wbsItems ?? 0}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        {(project.currentUserRole === "owner" || project.currentUserRole === "member") && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontalIcon className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openProjectFormModal(project.id)}>수정</DropdownMenuItem>
                              {project.currentUserRole === "owner" && (
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => deleteProject.mutate(project.id)}
                                >
                                  삭제
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <ProjectForm
        open={isProjectFormModalOpen}
        onClose={closeProjectFormModal}
        projectId={selectedProjectId ?? undefined}
      />
    </div>
  );
}
