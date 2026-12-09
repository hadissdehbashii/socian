import { config } from "dotenv";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../../.env") });
config({ path: resolve(__dirname, "../../.env") });

function derivedSecret(name: string) {
  const fromEnv = process.env[name];
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  const material = process.env.DATABASE_URL || "socion-dev-only";
  return createHash("sha256").update(`${name}:${material}`).digest("hex");
}

process.env.JWT_ACCESS_SECRET = derivedSecret("JWT_ACCESS_SECRET");
process.env.JWT_REFRESH_SECRET = derivedSecret("JWT_REFRESH_SECRET");
if (!process.env.COOKIE_SECURE) {
  process.env.COOKIE_SECURE = process.env.NODE_ENV === "production" ? "true" : "false";
}
if (process.env.NODE_ENV === "production") {
  const placeholders = new Set([
    "change-me-access-secret-32chars-min",
    "change-me-refresh-secret-32chars-min",
  ]);
  if (
    placeholders.has(process.env.JWT_ACCESS_SECRET) ||
    placeholders.has(process.env.JWT_REFRESH_SECRET)
  ) {
    throw new Error("Replace JWT_ACCESS_SECRET and JWT_REFRESH_SECRET before running in production.");
  }
}
