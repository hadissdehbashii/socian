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
  headers.set("x-forwarded-host", req.nextUrl.host);
  headers.set("x-forwarded-proto", req.nextUrl.protocol.replace(":", ""));

  const body =
    req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.from(await req.arrayBuffer());

  const res = await fetch(url, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  });

  const outHeaders = new Headers();
  const responseType = res.headers.get("content-type");
  if (responseType) outHeaders.set("content-type", responseType);
  const location = res.headers.get("location");
  if (location) outHeaders.set("location", location);
  for (const cookieHeader of res.headers.getSetCookie()) {
    outHeaders.append("set-cookie", cookieHeader);
  }
  return new NextResponse(await res.arrayBuffer(), {
    status: res.status,
    headers: outHeaders,
  });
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
