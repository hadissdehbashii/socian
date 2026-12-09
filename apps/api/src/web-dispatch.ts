import { Readable } from "node:stream";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Express } from "express";

type FakeResponse = {
  statusCode: number;
  headersSent: boolean;
  setHeader: (name: string, value: string | number | readonly string[]) => FakeResponse;
  getHeader: (name: string) => string | string[] | undefined;
  getHeaders: () => Record<string, string[]>;
  removeHeader: (name: string) => void;
  writeHead: (status: number, reason?: unknown, maybeHeaders?: unknown) => FakeResponse;
  write: (chunk?: unknown, encoding?: unknown, cb?: unknown) => boolean;
  end: (chunk?: unknown, encoding?: unknown, cb?: unknown) => FakeResponse;
  cork: () => void;
  uncork: () => void;
  flushHeaders: () => void;
  on: () => FakeResponse;
  once: () => FakeResponse;
  emit: () => boolean;
};

export function dispatchToExpress(app: Express, request: Request): Promise<Response> {
  return new Promise((resolve, reject) => {
    const url = new URL(request.url);
    const headers: IncomingMessage["headers"] = { host: url.host };
    request.headers.forEach((value, key) => {
      const current = headers[key];
      if (current) {
        headers[key] = Array.isArray(current) ? [...current, value] : [String(current), value];
      } else {
        headers[key] = value;
      }
    });

    const req = new Readable({ read() {} }) as Readable & IncomingMessage;
    req.method = request.method;
    req.url = `${url.pathname}${url.search}`;
    req.headers = headers;
    req.httpVersion = "1.1";
    req.httpVersionMajor = 1;
    req.httpVersionMinor = 1;

    const headerStore = new Map<string, string[]>();
    const chunks: Buffer[] = [];
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      const out = new Headers();
      for (const [key, values] of headerStore) {
        for (const value of values) {
          if (key === "set-cookie") out.append(key, value);
          else out.set(key, value);
        }
      }
      resolve(new Response(Buffer.concat(chunks), { status: res.statusCode, headers: out }));
    };

    const res: FakeResponse = {
      statusCode: 200,
      headersSent: false,
      setHeader(name, value) {
        const key = name.toLowerCase();
        headerStore.set(key, Array.isArray(value) ? value.map(String) : [String(value)]);
        return res;
      },
      getHeader(name) {
        const values = headerStore.get(name.toLowerCase());
        if (!values || values.length === 0) return undefined;
        return values.length === 1 ? values[0] : values;
      },
      getHeaders() {
        return Object.fromEntries(headerStore);
      },
      removeHeader(name) {
        headerStore.delete(name.toLowerCase());
      },
      writeHead(status, reason, maybeHeaders) {
        res.statusCode = status;
        const hdrs = typeof reason === "object" && reason !== null ? reason : maybeHeaders;
        if (hdrs && typeof hdrs === "object") {
          for (const [key, value] of Object.entries(hdrs as Record<string, string | string[]>)) {
            res.setHeader(key, value);
          }
        }
        res.headersSent = true;
        return res;
      },
      write(chunk, encoding, cb) {
        if (chunk) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
        if (typeof encoding === "function") encoding();
        if (typeof cb === "function") cb();
        return true;
      },
      end(chunk, encoding, cb) {
        if (typeof chunk !== "function" && chunk) res.write(chunk, encoding);
        res.headersSent = true;
        finish();
        if (typeof chunk === "function") chunk();
        else if (typeof encoding === "function") encoding();
        else if (typeof cb === "function") cb();
        return res;
      },
      cork() {},
      uncork() {},
      flushHeaders() {
        res.headersSent = true;
      },
      on() {
        return res;
      },
      once() {
        return res;
      },
      emit() {
        return false;
      },
    };

    void request
      .arrayBuffer()
      .then((buf) => {
        app(req, res as unknown as ServerResponse);
        if (buf.byteLength > 0) req.push(Buffer.from(buf));
        req.push(null);
      })
      .catch(reject);
  });
}
