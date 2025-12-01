import { proxyAuth, runtime, dynamic } from "../_proxy";

export { runtime, dynamic };

export async function POST(request: Request) {
  return proxyAuth(request);
}

