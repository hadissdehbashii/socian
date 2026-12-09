import { spawn } from "node:child_process";
import net from "node:net";

const webPort = process.env.PORT || process.env.WEB_PORT || "4317";
const apiPort = process.env.API_PORT || "4318";
process.env.API_PORT = String(apiPort);
process.env.WEB_PORT = String(webPort);
process.env.API_INTERNAL_URL = process.env.API_INTERNAL_URL || `http://127.0.0.1:${apiPort}`;

function waitUntilListening(port) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      const sock = new net.Socket();
      sock.setTimeout(800);
      sock.once("connect", () => {
        sock.destroy();
        resolve();
      });
      const retry = () => {
        sock.destroy();
        if (Date.now() - start > 45000) reject(new Error(`API did not listen on ${port}`));
        else setTimeout(tryOnce, 250);
      };
      sock.once("timeout", retry);
      sock.once("error", retry);
      sock.connect(Number(port), "127.0.0.1");
    };
    tryOnce();
  });
}

function run(cmd, args, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: "inherit",
      env: { ...process.env, ...extraEnv },
    });
    child.on("exit", (code) => {
      if (code) reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`));
      else resolve();
    });
  });
}

await run("pnpm", ["--filter", "@socion/api", "exec", "prisma", "migrate", "deploy"]);

const api = spawn("node", ["apps/api/dist/main.js"], {
  stdio: "inherit",
  env: { ...process.env, PORT: String(apiPort), API_PORT: String(apiPort) },
});
api.on("exit", (code) => {
  if (code) process.exit(code);
});

await waitUntilListening(apiPort);

const web = spawn(
  "pnpm",
  ["--filter", "@socion/web", "exec", "next", "start", "--hostname", "0.0.0.0", "--port", String(webPort)],
  { stdio: "inherit", env: { ...process.env, PORT: String(webPort) } },
);
web.on("exit", (code) => {
  api.kill();
  process.exit(code ?? 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    web.kill();
    api.kill();
  });
}
