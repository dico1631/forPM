"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateWBSItem, useUpdateWBSItem, useWBSItem } from "@/hooks/useWBS";

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: string;
  parentId?: string;
  itemId?: string;
}

interface FormValues {
  name: string;
  division: string;
  majorCategory: string;
  mediumCategory: string;
  minorCategory: string;
  status: string;
  plannedStartDate: string;
  plannedEndDate: string;
}

const DEFAULT_STATUSES = ["진행예정", "진행중", "완료", "보류", "중단"];

export default function WBSItemForm({ open, onClose, projectId, parentId, itemId }: Props) {
  const { data: item } = useWBSItem(itemId);
  const createItem = useCreateWBSItem();
  const updateItem = useUpdateWBSItem();
  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    defaultValues: { division: "과업", status: "진행예정" },
  });

  useEffect(() => {
    if (item) {
      reset({
        name: item.name ?? "",
        division: item.division,
        majorCategory: item.majorCategory,
        mediumCategory: item.mediumCategory ?? "",
        minorCategory: item.minorCategory ?? "",
        status: item.status,
        plannedStartDate: item.plannedStartDate ? item.plannedStartDate.slice(0, 10) : "",
        plannedEndDate: item.plannedEndDate ? item.plannedEndDate.slice(0, 10) : "",
      });
    } else {
      reset({
        name: "",
        division: "과업",
        majorCategory: "",
        mediumCategory: "",
        minorCategory: "",
        status: "진행예정",
        plannedStartDate: "",
        plannedEndDate: "",
      });
    }
  }, [item, reset]);

  const onSubmit = async (values: FormValues) => {
    if (itemId) {
      await updateItem.mutateAsync({ id: itemId, ...values });
    } else {
      await createItem.mutateAsync({ projectId, parentId: parentId ?? null, ...values });
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{itemId ? "WBS 항목 수정" : "WBS 항목 추가"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div>
            <Label>작업명</Label>
            <Input {...register("name")} placeholder="작업명" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>구분</Label>
              <Input {...register("division")} placeholder="과업" />
            </div>
            <div>
              <Label>상태</Label>
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEFAULT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label>대분류</Label>
              <Input {...register("majorCategory")} placeholder="대분류" />
            </div>
            <div>
              <Label>중분류</Label>
              <Input {...register("mediumCategory")} placeholder="중분류" />
            </div>
            <div>
              <Label>소분류</Label>
              <Input {...register("minorCategory")} placeholder="소분류" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>시작예정일</Label>
              <Input type="date" {...register("plannedStartDate")} />
            </div>
            <div>
              <Label>종료예정일</Label>
              <Input type="date" {...register("plannedEndDate")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" disabled={createItem.isPending || updateItem.isPending}>
              {itemId ? "수정" : "추가"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
