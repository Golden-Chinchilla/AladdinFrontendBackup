import { request } from "./http";

// 导出 API 错误类和响应类型，供外部使用
export { ApiError } from "./http";
export type { ResponseDto } from "./http";

export type DashboardData = {
  stats: {
    publishedAgents: number
    publishedAgentsThisMonth: number
    activeContracts: number
    activeContractsThisWeek: number
    completedJobs: number
    totalEarnings: number
    inProgressJobs: number
    disputes: number
    disputesThisWeek: number
  }
  tabCounts: {
    myPublishedJobs: number
    myPublishedAgents: number
    signedAgents: number
    disputedAgents: number
  }
}
/**
 * 登录认证相关的 API 封装
 * 
 * 这个文件定义了所有与用户认证相关的 API 请求：
 * - login: 用户登录，通过 Privy Identity Token 向后端认证
 * - refreshSession: 刷新用户会话，通过 Refresh Token 获取新的 Access Token
 * - logout: 用户登出，销毁后端会话
 * - getCurrentUser: 获取当前登录用户信息
 * 
 * 所有请求都通过 http.ts 中的 request 函数发送，自动携带 Cookie
 */

/**
 * 认证会话响应数据类型
 * 包含用户信息、会话 ID 和 Token 过期时间
 */
export type AuthSessionPayload = {
  user: Record<string, unknown>;      // 用户信息对象
  sessionId: string;                  // 会话 ID
  accessTokenExpiresAt: string;       // Access Token 过期时间
  refreshTokenExpiresAt: string;      // Refresh Token 过期时间
};

/**
 * 用户登录函数
 * 使用 Privy 返回的 identityToken 向后端进行认证
 * 后端会验证 token 并创建或更新用户，同时设置 HttpOnly Cookie
 * 
 * @param identityToken - Privy 生成的身份认证 Token
 * @returns 返回用户信息和会话信息
 */
export async function login(identityToken: string) {
  return request<AuthSessionPayload>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identityToken }),
  });
}

/**
 * 刷新用户会话
 * 当 Access Token 过期时，使用 Refresh Token（存储在 Cookie 中）获取新的 Access Token
 * 后端会验证 Refresh Token 并生成新的 Access Token
 * 
 * @returns 返回更新后的用户信息和会话信息
 */
export async function refreshSession() {
  return request<AuthSessionPayload>("/auth/refresh", { method: "POST" });
}

/**
 * 用户登出
 * 销毁后端会话，清除 Cookie 中的 Access Token 和 Refresh Token
 * 
 * @returns 返回 null
 */
export async function logout() {
  return request<null>("/auth/logout", { method: "POST" });
}

/**
 * 当前用户信息类型
 */
export type CurrentUserPayload = Record<string, unknown>;

/**
 * 获取当前登录用户信息
 * 需要携带有效的 Access Token（通过 Cookie 自动携带）
 * 用于验证用户是否已登录以及获取用户详细信息
 * 
 * @returns 返回当前用户的信息
 */
export async function getCurrentUser() {
  return request<CurrentUserPayload>("/users/me", { method: "GET" });
}
export async function getDashboard(id: number) {
  return request<DashboardData>("/users/" + id + "/dashboard", { method: "GET" });
}