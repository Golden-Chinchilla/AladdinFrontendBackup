import { ApiError, request, type ResponseDto } from "./http";

export { ApiError } from "./http";
export type { ResponseDto } from "./http";

type AgentChatPayload = {
  task_id: string
  prompt: string
  webhook_url: string
  count: number
}

export async function agentChat(payload: AgentChatPayload) {
  return request<AgentChatPayload>("/agent/chat", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getAgentsListById(id: Number) {
  return request<any>("/agents/owner/" + id, {
    method: "GET",
  });
}
export async function getSignedAgentsById(id: Number) {
  return request<any>("users/" + id + '/signed-agents', {
    method: "GET",
  });
}
export async function getDisputedAgentsById(id: Number) {
  return request<any>("users/" + id + '/disputed-agents', {
    method: "GET",
  });
}
export async function jobsSelectAsFinal(jobId: Number, agentId: Number) {
  return request<any>("jobs/" + jobId + "/select-final-agent", {
    method: "POST",
    body: JSON.stringify({ agentId: agentId }),
  });
}