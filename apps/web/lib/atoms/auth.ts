import { atom } from "jotai";
import type { UserInfo } from "./user";
import {
  getCurrentUser,
  login as loginWithBackend,
  logout as logoutFromBackend,
  refreshSession,
  ApiError,
} from "@/lib/api/auth";

/**
 * 认证状态机
 * 使用显式的状态类型，避免布尔状态爆炸
 * 
 * 状态流转路径：
 * idle → checking-session → session-valid ✅
 *                         ↓
 *                    need-token → fetching-token → logging-in → authenticated ✅
 *                                                               ↓
 *                                                            error ❌
 */
export type AuthState =
  | { status: "idle" }  // 初始状态，尚未开始认证流程
  | { status: "checking-session" }  // 正在检查后端是否已有有效会话
  | { status: "session-valid"; user: UserInfo }  // 后端会话有效，无需重新登录（刷新页面后恢复登录）
  | { status: "need-token" }  // 后端会话无效，需要获取 Privy Identity Token
  | { status: "fetching-token" }  // 正在从 Privy 获取 Identity Token
  | { status: "logging-in"; token: string }  // 正在使用 Identity Token 向后端登录
  | { status: "authenticated"; user: UserInfo }  // 后端登录成功，认证完成（首次登录）
  | { status: "error"; error: string; previousStatus?: string };  // 流程中出现错误

/**
 * 认证状态 atom
 */
export const authStateAtom = atom<AuthState>({ status: "idle" });

/**
 * 派生 atom：是否正在加载
 */
export const isAuthLoadingAtom = atom((get) => {
  const state = get(authStateAtom);
  return (
    state.status === "checking-session" ||
    state.status === "fetching-token" ||
    state.status === "logging-in"
  );
});

/**
 * 派生 atom：是否已认证（有后端会话）
 */
export const isAuthenticatedAtom = atom((get) => {
  const state = get(authStateAtom);
  return state.status === "authenticated" || state.status === "session-valid";
});

/**
 * 派生 atom：当前用户信息
 */
export const currentUserAtom = atom((get) => {
  const state = get(authStateAtom);
  if (state.status === "authenticated" || state.status === "session-valid") {
    return state.user;
  }
  return null;
});

/**
 * Action: 检查后端会话
 * 
 * 用于页面加载或 Privy 认证后检查后端会话状态
 * 会话检查策略：
 * 1. 尝试 getCurrentUser() - 如果有有效 session cookie 直接成功
 * 2. 如果 401，尝试 refreshSession() - 使用 refresh token 刷新会话
 * 3. 如果刷新失败，返回 need-token 状态 - 需要重新用 Identity Token 登录
 * 
 * @returns {boolean} 是否有有效的后端会话
 */
export const checkBackendSessionAtom = atom(
  null,
  async (get, set): Promise<boolean> => {
    set(authStateAtom, { status: "checking-session" });

    try {
      // 步骤 1: 尝试用现有 session cookie 获取用户信息
      const userData = await getCurrentUser();
      if (userData?.data) {
        const { id, name, address } = userData.data as any;
        const user: UserInfo = {
          userId: String(id || ""),
          name: name || "",
          address: address || "",
        };
        // ✅ 会话有效，直接使用
        set(authStateAtom, { status: "session-valid", user });
        return true;
      }
    } catch (error) {
      // 步骤 2: 如果是 401 未授权，尝试用 refresh token 刷新会话
      if (error instanceof ApiError && error.status === 401) {
        try {
          const sessionData = await refreshSession();
          if (sessionData?.data?.user) {
            const { id, name, address } = sessionData.data.user as any;
            const user: UserInfo = {
              userId: String(id || ""),
              name: name || "",
              address: address || "",
            };
            // ✅ 刷新成功，恢复会话
            set(authStateAtom, { status: "session-valid", user });
            return true;
          }
        } catch (refreshError) {
          // 步骤 3: 刷新也失败，需要重新用 Identity Token 登录
          if (
            refreshError instanceof ApiError &&
            refreshError.status === 401
          ) {
            // 🔄 触发重新登录流程
            set(authStateAtom, { status: "need-token" });
            return false;
          }

          set(authStateAtom, {
            status: "error",
            error: `刷新会话失败: ${refreshError instanceof Error ? refreshError.message : "未知错误"}`,
            previousStatus: "checking-session",
          });
          return false;
        }
      }

      set(authStateAtom, {
        status: "error",
        error: `会话检查失败: ${error instanceof Error ? error.message : "未知错误"}`,
        previousStatus: "checking-session",
      });
      return false;
    }

    set(authStateAtom, { status: "need-token" });
    return false;
  }
);

/**
 * Action: 使用 Identity Token 登录后端
 * 
 * 核心登录流程：
 * 1. Privy 认证完成后会返回 Identity Token
 * 2. 将 Identity Token 发送到后端 /auth/login
 * 3. 后端验证 token 并创建 session
 * 4. 返回用户信息并设置 session cookie
 * 
 * @param token - Privy Identity Token (JWT)
 */
export const loginBackendWithTokenAtom = atom(
  null,
  async (get, set, token: string) => {
    const currentState = get(authStateAtom);

    // 防止用同一个 token 重复登录（幂等性保证）
    if (currentState.status === "logging-in" && currentState.token === token) {
      return;
    }

    set(authStateAtom, { status: "logging-in", token });

    try {
      // 发送 Identity Token 到后端进行验证和登录
      const response = await loginWithBackend(token);

      if (response?.data?.user) {
        const { id, name, address } = response.data.user as any;
        const user: UserInfo = {
          userId: String(id || ""),
          name: name || "",
          address: address || "",
        };
        // ✅ 登录成功，后端已设置 session cookie
        set(authStateAtom, { status: "authenticated", user });
      } else {
        set(authStateAtom, {
          status: "error",
          error: "后端登录成功但未返回用户信息",
          previousStatus: "logging-in",
        });
      }
    } catch (error) {
      set(authStateAtom, {
        status: "error",
        error: `后端登录失败: ${error instanceof Error ? error.message : "未知错误"}`,
        previousStatus: "logging-in",
      });
    }
  }
);

/**
 * Action: 登出
 */
export const logoutAtom = atom(null, async (get, set) => {
  try {
    await logoutFromBackend();
  } catch (error) {
    // 忽略 401 错误
    if (!(error instanceof ApiError && error.status === 401)) {
      console.error("后端登出失败:", error);
    }
  } finally {
    set(authStateAtom, { status: "idle" });
  }
});

/**
 * Action: 重置到需要 token 状态（用于 Privy 登录后）
 */
export const resetToNeedTokenAtom = atom(null, (get, set) => {
  set(authStateAtom, { status: "need-token" });
});

/**
 * Action: 重置状态（用于 Privy 登出）
 */
export const resetAuthStateAtom = atom(null, (get, set) => {
  set(authStateAtom, { status: "idle" });
});