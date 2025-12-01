import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/** @type {import('next').NextConfig} */
const DEFAULT_BACKEND_BASE_URL =
  "http://aladdin-backend-alb-371303467.ap-northeast-1.elb.amazonaws.com";

const nextConfig = {
  transpilePackages: ["@aladdin/ui"],
  devIndicators: false,
  async rewrites() {
    const backendBase =
      process.env.BACKEND_BASE_URL?.replace(/\/$/, "") ?? DEFAULT_BACKEND_BASE_URL;

    return [
      {
        source: "/api/backend/:path*",
        destination: `${backendBase}/:path*`,
      },
    ];
  },
};

if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

export default nextConfig;
