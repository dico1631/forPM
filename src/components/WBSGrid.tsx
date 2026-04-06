"use client";

import { useState } from "react";
import { useWBSTree, useDeleteWBSItem } from "@/hooks/useWBS";
import { useUIStore } from "@/stores/uiStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlusIcon, MoreHorizontalIcon, LinkIcon } from "lucide-react";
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
  minorCategory?: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
  estimatedDuration?: number;
  actualDuration?: number;
  assignees?: { user: { name: string } }[];
  children?: WBSItem[];
  level: number;
}

const statusVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  진행예정: "secondary",
  진행중: "default",
  완료: "outline",
  보류: "destructive",
};

const flattenTree = (items: WBSItem[]): WBSItem[] =>
  items.flatMap((i) => [i, ...(i.children ? flattenTree(i.children) : [])]);

const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("ko-KR", { month: "2-digit", day: "2-digit" }) : "-");

export default function WBSGrid({ projectId, canEdit }: Props) {
  const { data: tree, isLoading } = useWBSTree(projectId);
  const deleteItem = useDeleteWBSItem();
  const { openDependencyModal } = useUIStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editItemId, setEditItemId] = useState<string | undefined>();
  const [parentId, setParentId] = useState<string | undefined>();

  const items = tree ? flattenTree(tree) : [];

  const handleAdd = (pid?: string) => {
    setParentId(pid);
    setEditItemId(undefined);
    setFormOpen(true);
  };
  const handleEdit = (id: string) => {
    setEditItemId(id);
    setParentId(undefined);
    setFormOpen(true);
  };
  const handleDelete = (id: string) => deleteItem.mutate({ id, projectId });

  return (
    <div className="p-4">
      {canEdit && (
        <div className="mb-3">
          <Button size="sm" onClick={() => handleAdd(undefined)}>
            <PlusIcon className="w-4 h-4 mr-1" /> 항목 추가
          </Button>
        </div>
      )}

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">코드</TableHead>
              <TableHead>작업명</TableHead>
              <TableHead className="w-20">구분</TableHead>
              <TableHead>대분류</TableHead>
              <TableHead>중분류</TableHead>
              <TableHead className="w-24">상태</TableHead>
              <TableHead>담당자</TableHead>
              <TableHead className="w-24">시작예정</TableHead>
              <TableHead className="w-24">종료예정</TableHead>
              <TableHead className="w-16">예상일</TableHead>
              {canEdit && <TableHead className="w-12"></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                  불러오는 중...
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                  WBS 항목이 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/30">
                  <TableCell className="font-mono text-xs">{item.code}</TableCell>
                  <TableCell>
                    <span style={{ paddingLeft: item.level * 16 }} className="text-sm">
                      {item.name ?? "-"}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{item.division}</TableCell>
                  <TableCell className="text-sm">{item.majorCategory}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.mediumCategory ?? "-"}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[item.status] ?? "outline"} className="text-xs">
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {item.assignees?.map((a) => a.user.name).join(", ") || "-"}
                  </TableCell>
                  <TableCell className="text-xs">{fmt(item.plannedStartDate)}</TableCell>
                  <TableCell className="text-xs">{fmt(item.plannedEndDate)}</TableCell>
                  <TableCell className="text-xs text-center">{item.estimatedDuration ?? "-"}</TableCell>
                  {canEdit && (
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreHorizontalIcon className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleAdd(item.id)}>
                            <PlusIcon className="w-3 h-3 mr-2" /> 하위 추가
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(item.id)}>수정</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openDependencyModal(item.id)}>
                            <LinkIcon className="w-3 h-3 mr-2" /> 의존성
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(item.id)}>
                            삭제
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <WBSItemForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        projectId={projectId}
        parentId={parentId}
        itemId={editItemId}
      />
    </div>
  );
}
