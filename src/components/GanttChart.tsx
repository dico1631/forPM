"use client";

import { useMemo } from "react";
import { useWBSTree } from "@/hooks/useWBS";
import { Badge } from "@/components/ui/badge";

interface Props {
  projectId: string;
}

interface GanttItem {
  id: string;
  code: string;
  name?: string;
  level: number;
  status: string;
  startDate: Date | null;
  endDate: Date | null;
  assignees?: { user: { name: string } }[];
}

const statusColors: Record<string, string> = {
  진행예정: "bg-slate-300",
  진행중: "bg-blue-400",
  완료: "bg-green-400",
  보류: "bg-yellow-400",
  중단: "bg-red-400",
};

export default function GanttChart({ projectId }: Props) {
  const { data: tree, isLoading } = useWBSTree(projectId);

  const { items, minDate, maxDate } = useMemo(() => {
    if (!tree) return { items: [], minDate: new Date(), maxDate: new Date() };

    interface RawNode extends GanttItem {
      children?: RawNode[];
      actualStartDate?: string;
      actualEndDate?: string;
      plannedStartDate?: string;
      plannedEndDate?: string;
    }
    const flatten = (nodes: RawNode[], level = 0): GanttItem[] =>
      nodes.flatMap((n) => [
        {
          id: n.id,
          code: n.code,
          name: n.name,
          level,
          status: n.status,
          startDate:
            (n.actualStartDate ?? n.plannedStartDate) ? new Date((n.actualStartDate ?? n.plannedStartDate)!) : null,
          endDate: (n.actualEndDate ?? n.plannedEndDate) ? new Date((n.actualEndDate ?? n.plannedEndDate)!) : null,
          assignees: n.assignees,
        },
        ...(n.children ? flatten(n.children, level + 1) : []),
      ]);

    const flat = flatten(tree);
    const dates = flat.flatMap((i) => [i.startDate, i.endDate]).filter(Boolean) as Date[];
    const minDate = dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : new Date();
    const maxDate = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : new Date();
    minDate.setDate(minDate.getDate() - 2);
    maxDate.setDate(maxDate.getDate() + 2);

    return { items: flat, minDate, maxDate };
  }, [tree]);

  const totalDays = Math.max(1, Math.ceil((maxDate.getTime() - minDate.getTime()) / 86400000));

  const getPos = (date: Date | null) => {
    if (!date) return null;
    return Math.max(0, Math.min(100, ((date.getTime() - minDate.getTime()) / 86400000 / totalDays) * 100));
  };

  // 날짜 헤더 생성
  const months: { label: string; width: number }[] = [];
  const cur = new Date(minDate);
  while (cur <= maxDate) {
    const label = `${cur.getFullYear()}.${String(cur.getMonth() + 1).padStart(2, "0")}`;
    const start = new Date(cur.getFullYear(), cur.getMonth(), 1);
    const end = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
    const visStart = start < minDate ? minDate : start;
    const visEnd = end > maxDate ? maxDate : end;
    const days = Math.ceil((visEnd.getTime() - visStart.getTime()) / 86400000) + 1;
    months.push({ label, width: (days / totalDays) * 100 });
    cur.setMonth(cur.getMonth() + 1);
    cur.setDate(1);
  }

  if (isLoading) return <div className="p-4 text-muted-foreground">불러오는 중...</div>;
  if (!items.length) return <div className="p-4 text-muted-foreground">WBS 항목이 없습니다.</div>;

  const ROW_H = 36;
  const LABEL_W = 280;

  return (
    <div className="border rounded-lg overflow-auto">
      <div style={{ minWidth: LABEL_W + 600 }}>
        {/* 헤더 */}
        <div className="flex border-b bg-muted/30 sticky top-0 z-10">
          <div
            style={{ width: LABEL_W, minWidth: LABEL_W }}
            className="border-r px-3 py-2 text-sm font-medium shrink-0"
          >
            항목
          </div>
          <div className="flex-1 flex">
            {months.map((m, i) => (
              <div
                key={i}
                style={{ width: `${m.width}%` }}
                className="border-r px-2 py-2 text-xs text-center font-medium"
              >
                {m.label}
              </div>
            ))}
          </div>
        </div>
        {/* 행 */}
        {items.map((item) => {
          const left = getPos(item.startDate);
          const right = getPos(item.endDate);
          const width = left !== null && right !== null ? Math.max(0.5, right - left) : null;

          return (
            <div key={item.id} className="flex border-b hover:bg-muted/20" style={{ height: ROW_H }}>
              <div
                style={{ width: LABEL_W, minWidth: LABEL_W, paddingLeft: 12 + item.level * 16 }}
                className="border-r flex items-center gap-2 shrink-0 pr-2"
              >
                <span className="text-xs text-muted-foreground w-8 shrink-0">{item.code}</span>
                <span className="text-sm truncate flex-1">{item.name ?? "-"}</span>
                <Badge variant="outline" className="text-xs shrink-0">
                  {item.status}
                </Badge>
              </div>
              <div className="flex-1 relative">
                {left !== null && width !== null && (
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 h-5 rounded ${statusColors[item.status] ?? "bg-slate-300"}`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${item.startDate?.toLocaleDateString()} ~ ${item.endDate?.toLocaleDateString()}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
