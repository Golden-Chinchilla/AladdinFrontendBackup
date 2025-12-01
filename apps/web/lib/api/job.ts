import { ApiError, request, type ResponseDto } from "./http";

export { ApiError } from "./http";
export type { ResponseDto } from "./http";

export async function jobsRequesterById(id: Number) {
  return request<any>("/jobs/requester/" + id, {
    method: "GET",
  });
}
export async function jobsMatchesById(id: Number) {
  return request<any>("jobs/" + id + "/matches", {
    method: "GET",
  });
}
export async function jobsArtifactsById(id: Number) {
  return request<any>("/jobs/" + id + "/artifacts", {
    method: "GET",
  });
}

export async function jobsDetailById(id: Number) {
  return request<any>("jobs/" + id, {
    method: "GET",
  });
}