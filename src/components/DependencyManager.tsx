"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2Icon } from "lucide-react";
import { useItemDependencies, useCreateDependency, useDeleteDependency } from "@/hooks/useDependencies";
import { useWBSTree } from "@/hooks/useWBS";

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: string;
  itemId: string;
}

interface WBSItem {
  id: string;
  code: string;
  name?: string;
  children?: WBSItem[];
}
interface DepRecord {
  id: string;
  dependencyType: string;
  predecessor: { code: string; name?: string };
  successor: { code: string; name?: string };
}

interface WBSItem {
  id: string;
  code: string;
  name?: string;
  children?: WBSItem[];
}

const flattenTree = (items: WBSItem[]): WBSItem[] =>
  items.flatMap((i) => [i, ...(i.children ? flattenTree(i.children) : [])]);

export default function DependencyManager({ open, onClose, projectId, itemId }: Props) {
  const { data, isLoading } = useItemDependencies(itemId);
  const { data: tree } = useWBSTree(projectId);
  const createDep = useCreateDependency();
  const deleteDep = useDeleteDependency();

  const [predecessorId, setPredecessorId] = useState("");
  const [depType, setDepType] = useState("FS");
  const [lagDays, setLagDays] = useState(0);
  const [error, setError] = useState("");

  const allItems = tree ? flattenTree(tree).filter((i) => i.id !== itemId) : [];

  const handleAdd = async () => {
    if (!predecessorId) {
      setError("선행 작업을 선택해주세요.");
      return;
    }
    setError("");
    try {
      await createDep.mutateAsync({ projectId, predecessorId, successorId: itemId, dependencyType: depType, lagDays });
      setPredecessorId("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>의존성 관리</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* 추가 폼 */}
          <div className="border rounded-lg p-3 space-y-3">
            <h4 className="text-sm font-medium">선행 작업 추가</h4>
            <div>
              <Label className="text-xs">선행 작업</Label>
              <Select value={predecessorId} onValueChange={setPredecessorId}>
                <SelectTrigger>
                  <SelectValue placeholder="선택..." />
                </SelectTrigger>
                <SelectContent>
                  {allItems.map((i) => (
                    <SelectItem key={i.id} value={i.id}>
                      {i.code} {i.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">의존성 유형</Label>
                <Select value={depType} onValueChange={setDepType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["FS", "SS", "FF", "SF"].map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Lag (일)</Label>
                <Input type="number" value={lagDays} onChange={(e) => setLagDays(Number(e.target.value))} />
              </div>
            </div>
            {error && <p className="text-destructive text-xs">{error}</p>}
            <Button size="sm" onClick={handleAdd} disabled={createDep.isPending}>
              추가
            </Button>
          </div>

          {/* 목록 */}
          {isLoading ? (
            <p className="text-sm text-muted-foreground">불러오는 중...</p>
          ) : (
            <div className="space-y-2">
              {data?.predecessors?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">선행 작업</p>
                  {data.predecessors.map((d: DepRecord) => (
                    <div key={d.id} className="flex items-center justify-between py-1 px-2 border rounded text-sm">
                      <span>
                        {d.predecessor.code} {d.predecessor.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{d.dependencyType}</Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive"
                          onClick={() => deleteDep.mutate({ id: d.id, itemId })}
                        >
                          <Trash2Icon className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {data?.successors?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">후행 작업</p>
                  {data.successors.map((d: DepRecord) => (
                    <div key={d.id} className="flex items-center justify-between py-1 px-2 border rounded text-sm">
                      <span>
                        {d.successor.code} {d.successor.name}
                      </span>
                      <Badge variant="outline">{d.dependencyType}</Badge>
                    </div>
                  ))}
                </div>
              )}
              {!data?.predecessors?.length && !data?.successors?.length && (
                <p className="text-sm text-muted-foreground text-center py-2">의존성이 없습니다.</p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
