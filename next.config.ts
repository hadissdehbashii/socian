import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  transpilePackages: ["@socion/domain"],
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/api/v1/[...path]": ["./apps/api/dist/**", "./apps/api/prisma/**"],
  },
  serverExternalPackages: [
    "@prisma/client",
    "argon2",
    "@nestjs/core",
    "@nestjs/common",
    "@nestjs/platform-express",
    "@nestjs/jwt",
    "@nestjs/swagger",
    "@nestjs/throttler",
  ],
};

export default nextConfig;
