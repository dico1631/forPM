"use client";

import { useWBSTree, useDeleteWBSItem } from "@/hooks/useWBS";
import { useUIStore } from "@/stores/uiStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlusIcon, LinkIcon, Trash2Icon, ChevronRightIcon, ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import WBSItemForm from "./WBSItemForm";

interface Props {
  projectId: string;
  canEdit: boolean;
}

interface WBSItem {
  id: string;
  code: string;
  name?: string;
  status: string;
  division: string;
  majorCategory: string;
  mediumCategory?: string;
  level: number;
  assignees?: { user: { name: string } }[];
  children?: WBSItem[];
}

const statusColors: Record<string, string> = {
  진행예정: "secondary",
  진행중: "default",
  완료: "outline",
  보류: "destructive",
};

function TreeNode({
  item,
  canEdit,
  projectId,
  onAdd,
  onDelete,
  onDep,
}: {
  item: WBSItem;
  canEdit: boolean;
  projectId: string;
  onAdd: (parentId: string) => void;
  onDelete: (id: string) => void;
  onDep: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const hasChildren = (item.children?.length ?? 0) > 0;
  const indent = item.level * 20;

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1.5 px-3 hover:bg-muted/50 rounded group"
        style={{ paddingLeft: `${indent + 12}px` }}
      >
        <button onClick={() => setOpen(!open)} className="w-4 shrink-0">
          {hasChildren ? (
            open ? (
              <ChevronDownIcon className="w-3 h-3" />
            ) : (
              <ChevronRightIcon className="w-3 h-3" />
            )
          ) : null}
        </button>
        <span className="text-xs text-muted-foreground w-12 shrink-0">{item.code}</span>
        <span className="flex-1 text-sm">{item.name ?? "-"}</span>
        <Badge
          variant={(statusColors[item.status] ?? "outline") as "default" | "secondary" | "outline" | "destructive"}
          className="text-xs"
        >
          {item.status}
        </Badge>
        <span className="text-xs text-muted-foreground">{item.assignees?.map((a) => a.user.name).join(", ")}</span>
        {canEdit && (
          <div className="hidden group-hover:flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onAdd(item.id)}>
              <PlusIcon className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onDep(item.id)}>
              <LinkIcon className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => onDelete(item.id)}>
              <Trash2Icon className="w-3 h-3" />
            </Button>
          </div>
        )}
      </div>
      {open &&
        item.children?.map((child) => (
          <TreeNode
            key={child.id}
            item={child}
            canEdit={canEdit}
            projectId={projectId}
            onAdd={onAdd}
            onDelete={onDelete}
            onDep={onDep}
          />
        ))}
    </div>
  );
}

export default function WBSTree({ projectId, canEdit }: Props) {
  const { data: tree, isLoading } = useWBSTree(projectId);
  const deleteItem = useDeleteWBSItem();
  const { openDependencyModal } = useUIStore();
  const [formOpen, setFormOpen] = useState(false);
  const [parentId, setParentId] = useState<string | undefined>();

  const handleAdd = (pid?: string) => {
    setParentId(pid);
    setFormOpen(true);
  };
  const handleDelete = (id: string) => deleteItem.mutate({ id, projectId });

  if (isLoading) return <div className="p-4 text-muted-foreground">불러오는 중...</div>;

  return (
    <div>
      {canEdit && (
        <div className="mb-3">
          <Button size="sm" onClick={() => handleAdd(undefined)}>
            <PlusIcon className="w-4 h-4 mr-1" /> 항목 추가
          </Button>
        </div>
      )}
      <div className="border rounded-lg overflow-hidden">
        {!tree?.length ? (
          <div className="p-8 text-center text-muted-foreground">WBS 항목이 없습니다.</div>
        ) : (
          tree.map((item: WBSItem) => (
            <TreeNode
              key={item.id}
              item={item}
              canEdit={canEdit}
              projectId={projectId}
              onAdd={handleAdd}
              onDelete={handleDelete}
              onDep={openDependencyModal}
            />
          ))
        )}
      </div>
      <WBSItemForm open={formOpen} onClose={() => setFormOpen(false)} projectId={projectId} parentId={parentId} />
    </div>
  );
}
