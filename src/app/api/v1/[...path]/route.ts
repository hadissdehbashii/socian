import { type NextRequest, NextResponse } from "next/server";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const runtime = "nodejs";

const API = process.env.API_INTERNAL_URL || "http://127.0.0.1:4318";

async function proxy(req: NextRequest, path: string[]) {
  const url = `${API}/api/v1/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;
  const headers = new Headers();
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const site = req.headers.get("sec-fetch-site");
  if (site) headers.set("sec-fetch-site", site);
  const origin = req.headers.get("origin") || req.nextUrl.origin;
  headers.set("origin", origin);

  const body =
    req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.from(await req.arrayBuffer());

  const res = await fetch(url, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  });

  const out = new NextResponse(await res.arrayBuffer(), {
    status: res.status,
    headers: {
      "content-type": res.headers.get("content-type") || "application/json",
    },
  });
  for (const cookieHeader of res.headers.getSetCookie()) {
    out.headers.append("set-cookie", cookieHeader);
  }
  return out;
}

async function inProcess(req: NextRequest) {
  const moduleUrl = pathToFileURL(join(process.cwd(), "apps/api/dist/http-app.js")).href;
  const { handleNestWebRequest } = await import(moduleUrl);
  return handleNestWebRequest(req);
}

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  if (process.env.VERCEL === "1" || process.env.NEST_IN_PROCESS === "true") {
    return inProcess(req);
  }
  return proxy(req, path);
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
