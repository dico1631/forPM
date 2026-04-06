"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProject, useCreateProject, useUpdateProject } from "@/hooks/useProjects";

interface Props {
  open: boolean;
  onClose: () => void;
  projectId?: string;
}

interface FormValues {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
}

export default function ProjectForm({ open, onClose, projectId }: Props) {
  const { data: project } = useProject(projectId);
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>();

  useEffect(() => {
    if (project) {
      reset({
        name: project.name,
        description: project.description ?? "",
        startDate: project.startDate ? project.startDate.slice(0, 10) : "",
        endDate: project.endDate ? project.endDate.slice(0, 10) : "",
      });
    } else {
      reset({ name: "", description: "", startDate: "", endDate: "" });
    }
  }, [project, reset]);

  const onSubmit = async (values: FormValues) => {
    if (projectId) {
      await updateProject.mutateAsync({ id: projectId, ...(values as unknown as Record<string, unknown>) });
    } else {
      await createProject.mutateAsync(values as unknown as Record<string, unknown>);
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{projectId ? "프로젝트 수정" : "새 프로젝트"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>프로젝트명 *</Label>
            <Input {...register("name", { required: true })} placeholder="프로젝트명" />
            {errors.name && <p className="text-destructive text-sm mt-1">필수 항목입니다.</p>}
          </div>
          <div>
            <Label>설명</Label>
            <Input {...register("description")} placeholder="설명" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>시작일</Label>
              <Input type="date" {...register("startDate")} />
            </div>
            <div>
              <Label>종료일</Label>
              <Input type="date" {...register("endDate")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" disabled={createProject.isPending || updateProject.isPending}>
              {projectId ? "수정" : "생성"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
