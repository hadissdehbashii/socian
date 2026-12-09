import { createHash, randomBytes } from "node:crypto";
import type { Request } from "express";

export type OAuthProvider = "google" | "github";

export function oauthConfigured(provider: OAuthProvider) {
  const prefix = provider.toUpperCase();
  const id = process.env[`${prefix}_CLIENT_ID`]?.trim() ?? "";
  const secret = process.env[`${prefix}_CLIENT_SECRET`]?.trim() ?? "";
  return id.length >= 8 && secret.length >= 8;
}

export function publicOrigin(req: Request) {
  const xfHost = req.header("x-forwarded-host")?.split(",")[0]?.trim();
  const xfProto = req.header("x-forwarded-proto")?.split(",")[0]?.trim();
  if (xfHost) return `${xfProto || "https"}://${xfHost}`;
  const env = process.env.WEB_ORIGIN?.split(",")[0]?.trim();
  if (env) return env.replace(/\/$/, "");
  const host = req.header("host");
  if (host) return `http://${host}`;
  return "http://127.0.0.1:4317";
}

export function webOrigin(req: Request) {
  return publicOrigin(req);
}

export function safeNext(raw: string | undefined) {
  if (!raw) return "/me";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/me";
  return raw.slice(0, 200);
}

export function callbackUrl(req: Request, provider: OAuthProvider) {
  return `${publicOrigin(req)}/api/v1/auth/${provider}/callback`;
}

export function pkcePair() {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function authorizeUrl(
  provider: OAuthProvider,
  input: { redirectUri: string; state: string; challenge: string },
) {
  const clientId = process.env[`${provider.toUpperCase()}_CLIENT_ID`]!.trim();
  if (provider === "google") {
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", input.redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", input.state);
    url.searchParams.set("code_challenge", input.challenge);
    url.searchParams.set("code_challenge_method", "S256");
    return url.toString();
  }
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", input.state);
  return url.toString();
}

export async function exchangeCode(
  provider: OAuthProvider,
  input: { code: string; redirectUri: string; verifier: string },
): Promise<{ accessToken: string }> {
  const clientId = process.env[`${provider.toUpperCase()}_CLIENT_ID`]!.trim();
  const clientSecret = process.env[`${provider.toUpperCase()}_CLIENT_SECRET`]!.trim();
  if (provider === "google") {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code: input.code,
        grant_type: "authorization_code",
        redirect_uri: input.redirectUri,
        code_verifier: input.verifier,
      }),
    });
    const data = (await res.json()) as { access_token?: string };
    if (!res.ok || !data.access_token) throw new Error("google_token");
    return { accessToken: data.access_token };
  }
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code: input.code,
      redirect_uri: input.redirectUri,
    }),
  });
  const data = (await res.json()) as { access_token?: string };
  if (!res.ok || !data.access_token) throw new Error("github_token");
  return { accessToken: data.access_token };
}

export async function fetchOAuthProfile(provider: OAuthProvider, accessToken: string) {
  if (provider === "google") {
    const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { authorization: `Bearer ${accessToken}` },
    });
    const data = (await res.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };
    if (!res.ok || !data.sub || !data.email || data.email_verified !== true) {
      throw new Error("google_profile");
    }
    return {
      providerAccountId: data.sub,
      email: data.email.trim().toLowerCase(),
      name: (data.name || data.email.split("@")[0]).slice(0, 80),
    };
  }
  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: "application/vnd.github+json",
      "user-agent": "socion",
    },
  });
  const user = (await userRes.json()) as { id?: number; login?: string; name?: string; email?: string };
  if (!userRes.ok || !user.id) throw new Error("github_profile");
  const emailsRes = await fetch("https://api.github.com/user/emails", {
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: "application/vnd.github+json",
      "user-agent": "socion",
    },
  });
  const emails = (await emailsRes.json()) as Array<{ email: string; primary?: boolean; verified?: boolean }>;
  const chosen = pickGithubVerifiedEmail(emailsRes.ok ? emails : null);
  if (!chosen) throw new Error("github_email");
  return {
    providerAccountId: String(user.id),
    email: chosen,
    name: (user.name || user.login || chosen.split("@")[0]).slice(0, 80),
  };
}

export function pickGithubVerifiedEmail(
  emails: Array<{ email?: string; primary?: boolean; verified?: boolean }> | null | undefined,
) {
  if (!Array.isArray(emails)) return null;
  const verified = emails.filter((e) => e.verified === true && typeof e.email === "string" && e.email.includes("@"));
  const chosen = verified.find((e) => e.primary) ?? verified[0];
  return chosen?.email ? chosen.email.trim().toLowerCase() : null;
}

export function suggestUsername(email: string, name: string) {
  const fromName = name.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
  const fromEmail = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
  const base = fromName.length >= 3 ? fromName : fromEmail.length >= 3 ? fromEmail : `member`;
  return base.slice(0, 32);
}
