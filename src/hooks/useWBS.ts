import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const api = (path: string, options?: RequestInit) =>
  fetch(path, { headers: { "Content-Type": "application/json" }, ...options }).then(async (r) => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "API error");
    return data;
  });

export function useWBSTree(projectId?: string) {
  return useQuery({
    queryKey: ["wbs", projectId],
    queryFn: () => api(`/api/wbs/project/${projectId}`).then((d) => d.tree),
    enabled: !!projectId,
  });
}

export function useWBSItem(id?: string) {
  return useQuery({
    queryKey: ["wbs-item", id],
    queryFn: () => api(`/api/wbs/${id}`).then((d) => d.item),
    enabled: !!id,
  });
}

export function useCreateWBSItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      api("/api/wbs", { method: "POST", body: JSON.stringify(data) }).then((d) => d.item),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["wbs", vars.projectId] }),
  });
}

export function useUpdateWBSItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Record<string, unknown>) =>
      api(`/api/wbs/${id}`, { method: "PUT", body: JSON.stringify(data) }).then((d) => d.item),
    onSuccess: (item) => {
      qc.invalidateQueries({ queryKey: ["wbs", item.projectId] });
      qc.invalidateQueries({ queryKey: ["wbs-item", item.id] });
    },
  });
}

export function useDeleteWBSItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string; projectId: string }) =>
      api(`/api/wbs/${id}`, { method: "DELETE" }).then((d) => ({ ...d, projectId })),
    onSuccess: (data) => qc.invalidateQueries({ queryKey: ["wbs", data.projectId] }),
  });
}
