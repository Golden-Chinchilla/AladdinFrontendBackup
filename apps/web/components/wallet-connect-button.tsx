"use client";

/**
 * 钱包连接按钮组件
 * 
 * 处理 Privy 认证与后端会话的同步：
 * 1. Privy 钱包连接：用户通过 Privy 连接钱包
 * 2. Identity Token 获取：从 Privy 获取身份认证 Token
 * 3. 后端会话同步：使用 Identity Token 向后端登录
 * 4. 会话状态管理：维护前后端会话一致性
 * 
 * 优化后的设计：
 * - 使用 Jotai atoms 管理认证状态（显式状态机）
 * - 减少 useEffect 数量（6个 → 3个）
 * - 移除大量防御性 ref，通过状态机控制流程
 */

import type { LinkedAccountWithMetadata } from "@privy-io/react-auth";
import {
  useIdentityToken,
  usePrivy,
  useUser,
  useWallets,
} from "@privy-io/react-auth";
import {
  Check,
  LayoutDashboard,
  Loader2,
  LogOut,
  User,
} from "lucide-react";
import Link from "next/link";
import { useAtom, useSetAtom, useAtomValue } from "jotai";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  authStateAtom,                  // 认证状态机（核心状态）
  isAuthLoadingAtom,              // 派生状态：是否正在加载（checking/fetching/logging-in）
  isAuthenticatedAtom,            // 派生状态：是否已认证（session-valid 或 authenticated）
  currentUserAtom,                // 派生状态：当前用户信息
  checkBackendSessionAtom,        // Action：检查后端会话是否有效
  loginBackendWithTokenAtom,      // Action：使用 Identity Token 向后端登录
  logoutAtom,                     // Action：登出（清理后端会话）
  resetToNeedTokenAtom,           // Action：重置为 need-token 状态（Privy 登录后触发）
  resetAuthStateAtom,             // Action：重置为 idle 状态（Privy 登出时触发）
} from "@/lib/atoms/auth";
import { userAtom } from "@/lib/atoms/user";

type Props = {
  className?: string;
};

/**
 * 截断钱包地址显示
 * 将完整的钱包地址截断为"0x1234...5678"格式
 */
function truncateAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * 钱包连接按钮组件
 * 负责处理前端 Privy 认证与后端会话的同步
 */
export function WalletConnectButton({ className = "" }: Props) {
  // === Privy Hooks ===
  const {
    ready,              // Privy SDK 是否已初始化完成
    authenticated,      // 用户是否已通过 Privy 连接钱包（前端层面）
    login: privyLogin,  // 打开 Privy 登录弹窗，让用户连接钱包
    logout: privyLogout,// 登出 Privy，断开钱包连接
  } = usePrivy();
  const { identityToken } = useIdentityToken();  // Privy 身份认证 Token（JWT），用于后端验证
  const { refreshUser } = useUser();             // 刷新 Privy 用户信息，并获取最新的 Identity Token
  const { wallets } = useWallets();              // 用户已连接的钱包列表（含地址、类型等）
  const { user } = usePrivy();                   // Privy 用户对象（含 linkedAccounts 等信息）

  // === Jotai Atoms (认证状态管理) ===
  const [authState, setAuthState] = useAtom(authStateAtom);
  const isLoading = useAtomValue(isAuthLoadingAtom);
  const isBackendAuthenticated = useAtomValue(isAuthenticatedAtom);
  const currentUser = useAtomValue(currentUserAtom);
  const setUserInfo = useSetAtom(userAtom);

  const checkBackendSession = useSetAtom(checkBackendSessionAtom);
  const loginBackendWithToken = useSetAtom(loginBackendWithTokenAtom);
  const logout = useSetAtom(logoutAtom);
  const resetToNeedToken = useSetAtom(resetToNeedTokenAtom);
  const resetAuthState = useSetAtom(resetAuthStateAtom);

  // === 本地 UI 状态 ===
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // 登出过程保护：避免在登出中触发静默 refresh/user/me
  const loggingOutRef = useRef(false);

  // === Token 管理 ===
  const [resolvedToken, setResolvedToken] = useState<string | null>(
    identityToken ?? null
  );

  // Effect 1: 点击外部关闭菜单
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // Effect 2: 核心认证流程编排 - 状态机驱动
  useEffect(() => {
    // 登出过程中，跳过认证流程编排，防止触发 refreshUser()
    if (loggingOutRef.current) return;
    if (!ready || !authenticated) {
      // Privy 未就绪或未认证 → 重置所有状态
      setOpen(false);
      setResolvedToken(null);
      resetAuthState();
      return;
    }

    // 用于取消异步操作的标志
    let cancelled = false;

    // 🎯 状态机驱动的认证流程
    const handleAuthFlow = async () => {
      switch (authState.status) {
        case "idle":
          // 开始检查后端会话状态
          await checkBackendSession();
          break;

        case "need-token":
          // 需要获取 Identity Token 进行登录
          if (resolvedToken) {
            // 已有 token，直接登录后端
            await loginBackendWithToken(resolvedToken);
          } else {
            // 获取新的 Identity Token
            setAuthState({ status: "fetching-token" });
            try {
              // 调用 Privy API 刷新用户信息，同时获取最新的 Identity Token
              const refreshedUser = await refreshUser();

              // 异步操作完成后检查是否已取消
              if (cancelled) return;

              // 提取 Identity Token，优先使用 refreshUser 返回的，其次是 hook 中的
              const token =
                (refreshedUser as any)?.identityToken ?? identityToken ?? null;

              if (token) {
                setResolvedToken(token);
                if (cancelled) return;
                await loginBackendWithToken(token);
              } else {
                if (cancelled) return;
                setAuthState({
                  status: "error",
                  error: "无法从 Privy 获取 Identity Token，请检查配置",
                  previousStatus: "fetching-token",
                });
              }
            } catch (error) {
              if (cancelled) return;
              setAuthState({
                status: "error",
                error: `获取 Identity Token 失败: ${error instanceof Error ? error.message : "未知错误"}`,
                previousStatus: "fetching-token",
              });
            }
          }
          break;

        case "error":
          // 错误状态 - 记录错误信息，用户可手动重试
          console.error("认证流程错误:", authState.error);
          break;

        // 其他状态（checking-session, logging-in, authenticated, session-valid）
        // 由对应的 atom action 处理，无需在此处理
        default:
          break;
      }
    };

    // 执行认证流程
    handleAuthFlow();

    // Cleanup: 组件卸载或依赖变化时，标记为已取消
    // 防止在组件卸载后仍然尝试更新状态
    return () => {
      cancelled = true;
    };
  }, [
    ready,
    authenticated,
    authState.status, // 🔑 关键依赖：状态变化驱动流程
    identityToken,
    resolvedToken,
    checkBackendSession,
    loginBackendWithToken,
    refreshUser,
    setAuthState,
  ]);

  // Effect 2.1: 将认证完成后的用户信息同步到旧的 userAtom（兼容旧代码场景）
  // 说明：现有部分页面仍依赖 userAtom（如 agent-detail-modal.tsx、deploy/page.tsx），
  // 这里在 currentUser 变化时进行写入，确保钱包登录后能拿到用户信息
  useEffect(() => {
    setUserInfo(currentUser);
  }, [currentUser, setUserInfo]);

  // Effect 3: 同步 Privy 的 identityToken
  // 当 Privy 的 identityToken hook 返回新值时，同步到本地状态
  // 场景：首次连接、页面刷新、Token 自动刷新
  useEffect(() => {
    if (identityToken) {
      setResolvedToken(identityToken);
    }
  }, [identityToken]);

  // 提取主钱包地址
  // 优先使用 wallets[0]（当前活跃钱包），其次从 linkedAccounts 中查找
  const primaryWalletAddress = useMemo(() => {
    // 方式 1：从 useWallets hook 获取当前连接的钱包
    const connectedWallet = wallets[0];
    if (connectedWallet?.address) {
      return connectedWallet.address;
    }

    // 方式 2：从 Privy 用户对象的 linkedAccounts 中查找钱包账户
    type WalletAccount = Extract<LinkedAccountWithMetadata, { type: "wallet" }>;
    const linkedWallet = user?.linkedAccounts?.find(
      (account): account is WalletAccount => account.type === "wallet"
    );

    return linkedWallet?.address ?? null;
  }, [user, wallets]);

  // === 事件处理 ===
  const handleButtonClick = async () => {
    if (!authenticated) {
      // 用户未连接钱包 → 启动 Privy 登录
      // Provider 尚未就绪时，直接忽略点击，避免异常
      if (!ready) return;
      // 设置为需要 token 状态，登录后直接进入认证流程
      resetToNeedToken();
      // 直接触发登录，不等待 Promise，确保属于用户手势触发（避免部分浏览器阻止弹窗）
      try {
        void privyLogin({ loginMethods: ["wallet"] });
      } catch (e) {
        console.error("privyLogin failed:", e);
      }
      return;
    }

    // 已连接 → 切换下拉菜单
    setOpen((value) => !value);
  };

  const handleLogout = async () => {
    setOpen(false);
    // 先登出 Privy，再清理后端，避免 SDK 静默刷新生成新 token
    loggingOutRef.current = true;
    try {
      await privyLogout(); // 断开 Privy 钱包连接（清理 auth.privy.io 的会话）
    } catch (e) {
      console.error("privyLogout failed:", e);
    }
    try {
      await logout(); // 清理后端 session（基于 Cookie）
    } catch (e) {
      console.error("backend logout failed:", e);
    } finally {
      setResolvedToken(null); // 清理本地 token
      resetAuthState();       // 回到未认证视图
      loggingOutRef.current = false;
    }
  };

  // === UI 状态计算 ===
  const label = authenticated
    ? primaryWalletAddress
      ? truncateAddress(primaryWalletAddress)
      : "Wallet Connected"
    : "Connect Wallet";

  const showSpinner = authenticated && isLoading;

  if (!ready) {
    return (
      <div className={cn("relative", className)}>
        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-neutral-600 shadow-sm backdrop-blur-sm"
        >
          Loading
          <span className="wallet-loading-dots" aria-hidden="true">
            <span className="wallet-loading-dot" />
            <span className="wallet-loading-dot" />
            <span className="wallet-loading-dot" />
          </span>
        </span>
        <style jsx>{`
          .wallet-loading-dots {
            display: inline-flex;
            margin-left: 6px;
            gap: 2px;
          }

          .wallet-loading-dot {
            width: 4px;
            height: 4px;
            border-radius: 9999px;
            background-color: rgba(75, 85, 99, 0.75);
            animation: wallet-loading-dot 1.2s ease-in-out infinite;
            opacity: 0.25;
          }

          .wallet-loading-dot:nth-child(2) {
            animation-delay: 0.2s;
          }

          .wallet-loading-dot:nth-child(3) {
            animation-delay: 0.4s;
          }

          @keyframes wallet-loading-dot {
            0%,
            70%,
            100% {
              opacity: 0.25;
              transform: translateY(0);
            }
            35% {
              opacity: 1;
              transform: translateY(-2px);
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleButtonClick}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-sm transition hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2",
          authenticated && "pl-3 pr-3"
        )}
        aria-haspopup={authenticated ? "menu" : undefined}
        aria-expanded={authenticated ? open : undefined}
      >
        {authenticated ? (
          // 为避免按钮左侧 icon 在认证完成后短暂闪烁 loading，这里始终显示静态 User 图标
          <User className="h-4 w-4 text-slate-600" aria-hidden />
        ) : null}
        <span>{label}</span>
      </button>

      {/* 下拉菜单 */}
      {authenticated && open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-neutral-200/70 bg-white/95 p-3 shadow-lg backdrop-blur"
        >
          {/* 钱包状态显示 */}
          <div className="flex items-center justify-between rounded-xl bg-neutral-100/70 px-3 py-3">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-neutral-500">
                已连接钱包
              </p>
              <p className="mt-1 text-sm font-medium text-neutral-900">
                {primaryWalletAddress
                  ? truncateAddress(primaryWalletAddress)
                  : label}
              </p>
            </div>

            {/* 认证状态图标 */}
            {showSpinner ? (
              <Loader2 className="h-5 w-5 animate-spin text-neutral-500" aria-hidden />
            ) : isBackendAuthenticated ? (
              <Check className="h-5 w-5 text-emerald-500" aria-hidden />
            ) : null}
          </div>

          {/* 菜单项 */}
          <div className="mt-3 flex flex-col gap-1">
            <Link
              href="/dashboard"
              role="menuitem"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              onClick={() => setOpen(false)}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden />
              Dashboard
            </Link>
          </div>

          {/* 登出按钮 */}
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
