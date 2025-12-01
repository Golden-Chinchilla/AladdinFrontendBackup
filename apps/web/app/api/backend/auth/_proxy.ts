export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getBackendBase() {
  const base = process.env.BACKEND_BASE_URL;
  if (!base) throw new Error("BACKEND_BASE_URL is not set");
  return base.replace(/\/$/, "");
}

function buildUpstreamUrl(req: Request) {
  const inUrl = new URL(req.url);
  // Strip the frontend proxy prefix `/api/backend`
  const pathAfterPrefix = inUrl.pathname.replace(/^\/api\/backend/, "");
  const target = `${getBackendBase()}${pathAfterPrefix}${inUrl.search}`;
  return target;
}

type NodeRequestInit = RequestInit & { duplex?: "half" };

export async function proxyAuth(request: Request) {
  const url = buildUpstreamUrl(request);

  // Forward minimal necessary headers; keep cookies for refresh/logout
  const headers: Record<string, string> = {};
  const contentType = request.headers.get("content-type");
  if (contentType) headers["content-type"] = contentType;
  const cookie = request.headers.get("cookie");
  if (cookie) headers["cookie"] = cookie;
  const authorization = request.headers.get("authorization");
  if (authorization) headers["authorization"] = authorization;

  const init: NodeRequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  // Node.js fetch 需要在传递流式 body 时显式设置 duplex
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (request.body) {
      init.body = request.body;
      init.duplex = "half";
    } else {
      const buffer = await request.arrayBuffer();
      if (buffer.byteLength > 0) {
        init.body = buffer;
      }
    }
  }

  const upstream = await fetch(url, init);

  // Reconstruct response ensuring multiple Set-Cookie are preserved
  const resHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return; // handle below with append
    resHeaders.set(key, value);
  });

  const setCookies: string[] =
    // @ts-ignore - getSetCookie is available in undici/Node fetch
    typeof upstream.headers.getSetCookie === "function"
      // @ts-ignore
      ? upstream.headers.getSetCookie()
      : (() => {
          const single = upstream.headers.get("set-cookie");
          return single ? [single] : [];
        })();

  for (const c of setCookies) {
    resHeaders.append("Set-Cookie", c);
  }

  const body = upstream.body ?? (await upstream.arrayBuffer());
  return new Response(body as any, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: resHeaders,
  });
}
