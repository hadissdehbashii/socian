import type { NextConfig } from "next";

const api = process.env.API_INTERNAL_URL || "http://127.0.0.1:4318";

const nextConfig: NextConfig = {
  transpilePackages: ["@socion/domain"],
  async rewrites() {
    return [
      {
        source: "/api/docs",
        destination: `${api}/api/docs`,
      },
      {
        source: "/api/docs-json",
        destination: `${api}/api/docs-json`,
      },
    ];
  },
};

export default nextConfig;
