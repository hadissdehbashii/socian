import { config } from "dotenv";
import { resolve } from "node:path";
import { resolveJwtSecrets } from "./jwt-secrets";

config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../../.env") });
config({ path: resolve(__dirname, "../../.env") });

const { access, refresh } = resolveJwtSecrets(process.env);
process.env.JWT_ACCESS_SECRET = access;
process.env.JWT_REFRESH_SECRET = refresh;
if (!process.env.COOKIE_SECURE) {
  process.env.COOKIE_SECURE = process.env.NODE_ENV === "production" ? "true" : "false";
}
