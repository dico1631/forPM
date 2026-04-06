"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2Icon, SearchIcon } from "lucide-react";
import { useAddMember, useRemoveMember } from "@/hooks/useProjects";
import { useQuery } from "@tanstack/react-query";

interface Member {
  id: string;
  userId: string;
  role: string;
  user: { id: string; name: string; email: string; department?: string };
}
interface Props {
  open: boolean;
  onClose: () => void;
  projectId: string;
  members: Member[];
}

export default function ProjectMembers({ open, onClose, projectId, members }: Props) {
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [role, setRole] = useState("member");
  const addMember = useAddMember();
  const removeMember = useRemoveMember();

  const { data: searchResult } = useQuery({
    queryKey: ["users-search", search],
    queryFn: () =>
      fetch(`/api/users/search?q=${encodeURIComponent(search)}`)
        .then((r) => r.json())
        .then((d) => d.users),
    enabled: search.length >= 1,
  });

  const handleAdd = async () => {
    if (!selectedUserId) return;
    await addMember.mutateAsync({ projectId, userId: selectedUserId, role });
    setSelectedUserId("");
    setSearch("");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>멤버 관리</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* 멤버 추가 */}
          <div className="border rounded-lg p-3 space-y-3">
            <h4 className="text-sm font-medium">멤버 추가</h4>
            <div className="relative">
              <SearchIcon className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-8"
                placeholder="이름으로 검색..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSelectedUserId("");
                }}
              />
            </div>
            {searchResult?.length > 0 && !selectedUserId && (
              <div className="border rounded-md overflow-hidden">
                {searchResult.map((u: { id: string; name: string; email: string; department?: string }) => (
                  <button
                    key={u.id}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted flex items-center justify-between"
                    onClick={() => {
                      setSelectedUserId(u.id);
                      setSearch(`${u.name} (${u.email})`);
                    }}
                  >
                    <span>{u.name}</span>
                    <span className="text-muted-foreground text-xs">{u.department}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">member</SelectItem>
                  <SelectItem value="guest">guest</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" onClick={handleAdd} disabled={!selectedUserId || addMember.isPending}>
                추가
              </Button>
            </div>
          </div>

          {/* 멤버 목록 */}
          <div className="space-y-1">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2 px-3 border rounded-lg">
                <div>
                  <span className="text-sm font-medium">{m.user.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{m.user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{m.role}</Badge>
                  {m.role !== "owner" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => removeMember.mutate({ projectId, userId: m.userId })}
                    >
                      <Trash2Icon className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
