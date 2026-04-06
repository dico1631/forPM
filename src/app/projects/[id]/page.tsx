"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useProject } from "@/hooks/useProjects";
import { useUIStore } from "@/stores/uiStore";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeftIcon, UsersIcon, LogOutIcon } from "lucide-react";
import AuthInitializer from "@/components/AuthInitializer";
import WBSGrid from "@/components/WBSGrid";
import WBSTree from "@/components/WBSTree";
import GanttChart from "@/components/GanttChart";
import ProjectMembers from "@/components/ProjectMembers";
import DependencyManager from "@/components/DependencyManager";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: project, isLoading } = useProject(id);
  const { user, logout } = useAuthStore();
  const {
    isDependencyModalOpen,
    closeDependencyModal,
    selectedWBSItemId,
    isProjectMemberModalOpen,
    openProjectMemberModal,
    closeProjectMemberModal,
  } = useUIStore();

  if (isLoading)
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">불러오는 중...</div>;
  if (!project)
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        프로젝트를 찾을 수 없습니다.
      </div>
    );

  const canEdit = project.currentUserRole === "owner" || project.currentUserRole === "member";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthInitializer />
      {/* 헤더 */}
      <header className="border-b px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/projects")}>
            <ArrowLeftIcon className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">{project.name}</h1>
            {project.description && <p className="text-sm text-muted-foreground">{project.description}</p>}
          </div>
          <Badge variant="outline">{project.currentUserRole ?? "조회"}</Badge>
        </div>
        <div className="flex items-center gap-2">
          {project.currentUserRole === "owner" && (
            <Button variant="outline" size="sm" onClick={openProjectMemberModal}>
              <UsersIcon className="w-4 h-4 mr-1" /> 멤버 관리
            </Button>
          )}
          <span className="text-sm text-muted-foreground">{user?.email}</span>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOutIcon className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* 탭 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Tabs defaultValue="grid" className="flex-1 flex flex-col">
          <div className="border-b px-6">
            <TabsList className="h-10">
              <TabsTrigger value="grid">그리드</TabsTrigger>
              <TabsTrigger value="tree">트리</TabsTrigger>
              <TabsTrigger value="gantt">간트차트</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="grid" className="flex-1 overflow-auto m-0">
            <WBSGrid projectId={id} canEdit={canEdit} />
          </TabsContent>
          <TabsContent value="tree" className="flex-1 overflow-auto m-0 p-4">
            <WBSTree projectId={id} canEdit={canEdit} />
          </TabsContent>
          <TabsContent value="gantt" className="flex-1 overflow-auto m-0 p-4">
            <GanttChart projectId={id} />
          </TabsContent>
        </Tabs>
      </div>

      {/* 모달들 */}
      {isDependencyModalOpen && selectedWBSItemId && (
        <DependencyManager
          open={isDependencyModalOpen}
          onClose={closeDependencyModal}
          projectId={id}
          itemId={selectedWBSItemId}
        />
      )}
      {isProjectMemberModalOpen && (
        <ProjectMembers
          open={isProjectMemberModalOpen}
          onClose={closeProjectMemberModal}
          projectId={id}
          members={project.members ?? []}
        />
      )}
    </div>
  );
}
