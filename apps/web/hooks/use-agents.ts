import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAgents, searchAgents, fetchAgent, updateAgent ,getAgent} from "@/lib/api";

export function useAgents(agentClassification?: string) {
  return useQuery({
    queryKey: ["agents", agentClassification],
    queryFn: () => fetchAgents(agentClassification),
  });
}

export function useSearchAgents() {
  return useQuery({
    queryKey: ["agents", "search"],
    queryFn: () => searchAgents(),
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: ["agent", id],
    queryFn: () => fetchAgent(id),
    enabled: !!id,
  });
}
export function useGetAgent(id: number) {
  return useQuery({
    queryKey: ["agent", id],
    queryFn: () => getAgent(id),
    enabled: !!id,
  });
}
export function useUpdateAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, updateData }: { id: number; updateData: Partial<any> }) => 
      updateAgent(id, updateData),
    onSuccess: (data, variables) => {
      // 更新单个agent的缓存
      queryClient.setQueryData(["agent", variables.id.toString()], data);
      // 更新agents列表的缓存
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
}