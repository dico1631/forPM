import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const api = (path: string, options?: RequestInit) =>
  fetch(path, { headers: { "Content-Type": "application/json" }, ...options }).then(async (r) => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "API error");
    return data;
  });

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: () => api("/api/projects").then((d) => d.projects),
  });
}

export function useProject(id?: string) {
  return useQuery({
    queryKey: ["projects", id],
    queryFn: () => api(`/api/projects/${id}`).then((d) => d.project),
    enabled: !!id,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      api("/api/projects", { method: "POST", body: JSON.stringify(data) }).then((d) => d.project),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Record<string, unknown>) =>
      api(`/api/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }).then((d) => d.project),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["projects", id] });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/projects/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useAddMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, userId, role }: { projectId: string; userId: string; role?: string }) =>
      api(`/api/projects/${projectId}/members`, { method: "POST", body: JSON.stringify({ userId, role }) }),
    onSuccess: (_, { projectId }) => qc.invalidateQueries({ queryKey: ["projects", projectId] }),
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, userId }: { projectId: string; userId: string }) =>
      api(`/api/projects/${projectId}/members`, { method: "DELETE", body: JSON.stringify({ userId }) }),
    onSuccess: (_, { projectId }) => qc.invalidateQueries({ queryKey: ["projects", projectId] }),
  });
}
