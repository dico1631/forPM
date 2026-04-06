import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const api = (path: string, options?: RequestInit) =>
  fetch(path, { headers: { "Content-Type": "application/json" }, ...options }).then(async (r) => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "API error");
    return data;
  });

export function useItemDependencies(itemId?: string) {
  return useQuery({
    queryKey: ["dependencies", itemId],
    queryFn: () => api(`/api/dependencies/item/${itemId}`),
    enabled: !!itemId,
  });
}

export function useCreateDependency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      api("/api/dependencies", { method: "POST", body: JSON.stringify(data) }).then((d) => d.dependency),
    onSuccess: (dep) => {
      qc.invalidateQueries({ queryKey: ["dependencies", dep.successorId] });
      qc.invalidateQueries({ queryKey: ["dependencies", dep.predecessorId] });
    },
  });
}

export function useDeleteDependency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, itemId }: { id: string; itemId: string }) =>
      api(`/api/dependencies/${id}`, { method: "DELETE" }).then((d) => ({ ...d, itemId })),
    onSuccess: (data) => qc.invalidateQueries({ queryKey: ["dependencies", data.itemId] }),
  });
}
