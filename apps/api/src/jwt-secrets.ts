import { randomBytes } from "node:crypto";

const PLACEHOLDERS = new Set([
  "change-me-access-secret-32chars-min",
  "change-me-refresh-secret-32chars-min",
]);

function generateSecret() {
  return randomBytes(48).toString("hex");
}

export function resolveJwtSecret(name: string, env: NodeJS.ProcessEnv): string {
  const fromEnv = env[name]?.trim() ?? "";
  const db = env.DATABASE_URL?.trim() ?? "";
  const production = env.NODE_ENV === "production";
  if (fromEnv && fromEnv === db) {
    return generateSecret();
  }
  if (fromEnv.length >= 32 && !PLACEHOLDERS.has(fromEnv)) {
    return fromEnv;
  }
  if (fromEnv.length >= 32 && !production) {
    return fromEnv;
  }
  return generateSecret();
}

export function resolveJwtSecrets(env: NodeJS.ProcessEnv) {
  const access = resolveJwtSecret("JWT_ACCESS_SECRET", env);
  let refresh = resolveJwtSecret("JWT_REFRESH_SECRET", env);
  if (refresh === access) {
    refresh = generateSecret();
  }
  return { access, refresh };
}
