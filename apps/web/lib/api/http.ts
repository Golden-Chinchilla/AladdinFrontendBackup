/**
 * 通用的后端 API 请求封装。
 * - 统一拼接 API 基础路径，确保所有请求都命中代理。
 * - 默认携带 Cookie（credentials: include），方便复用后端会话。
 * - 统一解析 JSON 响应并抛出带状态码的错误，便于上层统一处理。
 */

// 默认的 API 基础路径，用于代理到后端服务
const DEFAULT_API_BASE_URL = "/api/backend";

// 从环境变量读取 API 基础路径，如果没有配置则使用默认值
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? DEFAULT_API_BASE_URL;

/**
 * 自定义 API 错误类
 * 用于封装后端返回的错误信息，包含 HTTP 状态码和响应体
 */
export class ApiError extends Error {
  readonly status: number;      // HTTP 状态码
  readonly payload?: unknown;   // 错误响应体

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

/**
 * 后端统一响应格式
 * @template T - 响应数据的类型
 */
export type ResponseDto<T> = {
  code: number;       // 业务状态码
  message: string;    // 响应消息
  data: T;            // 响应数据
  timestamp: string;  // 时间戳
};

/**
 * 通用 HTTP 请求函数
 * 封装了 fetch API，自动处理：
 * 1. API 路径拼接
 * 2. Cookie 携带（用于会话保持）
 * 3. JSON 请求头设置
 * 4. 响应解析和错误处理
 * 
 * @template T - 响应数据的类型
 * @param path - API 路径（相对路径，会自动拼接基础路径）
 * @param init - fetch 配置项
 * @returns Promise<ResponseDto<T>> - 返回包装后的响应数据
 * @throws {ApiError} - 当请求失败或响应格式不正确时抛出
 */
export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<ResponseDto<T>> {
  // 标准化路径，确保以 / 开头
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  const { headers, body, ...rest } = init;
  const normalizedHeaders = new Headers(headers);

  // 如果有请求体且没有设置 content-type，自动设置为 JSON
  if (body && !normalizedHeaders.has("content-type")) {
    normalizedHeaders.set("content-type", "application/json");
  }

  // 发送请求，自动携带 Cookie（用于维持登录会话）
  const response = await fetch(url, {
    credentials: "include",  // 携带 Cookie，用于后端会话验证
    ...rest,
    headers: normalizedHeaders,
    body,
  });

  // 解析响应体
  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const parsedBody = isJson ? await response.json() : await response.text();

  // 如果后端返回非 JSON 格式，抛出错误
  if (!isJson) {
    throw new ApiError("响应格式不是 JSON", response.status, parsedBody);
  }

  // 处理 HTTP 错误状态
  if (!response.ok) {
    const errorMessage =
      typeof parsedBody === "object" && parsedBody && "message" in parsedBody
        ? String((parsedBody as { message?: unknown }).message ?? "请求失败")
        : `请求失败，状态码 ${response.status}`;

    throw new ApiError(errorMessage, response.status, parsedBody);
  }

  return parsedBody as ResponseDto<T>;
}