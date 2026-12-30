// Bounded server + test harness. Build first with npm run build.
// Run: node tests/run-qa.mjs [Playwright arguments]. QA_SERVER_MODE=dev permits dev diagnostics.
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const origin = "http://127.0.0.1:3199";
const children = [];

/** Demo Playwright flows require the illustration catalogue, not live BOMI credentials from .env.local */
function qaProcessEnv(extra = {}) {
  const env = { ...process.env, STOREFRONT_QA_DEMO: "1", ...extra };
  for (const key of Object.keys(env)) {
    if (key.startsWith("BOMI_")) env[key] = "";
  }
  delete env.VERCEL_ENV;
  return env;
}
let serverLog = "";
let timedOut = false;
let interrupted = false;
function child(args, options = {}) {
  const processChild = spawn(process.execPath, args, { detached: true, ...options });
  children.push(processChild);
  return processChild;
}
function terminate(processChild, signal) {
  try { process.kill(-processChild.pid, signal); } catch { /* Already exited. */ }
}
let forceStop;
function stopChildren() {
  for (const processChild of children) terminate(processChild, "SIGTERM");
  forceStop ??= setTimeout(() => {
    for (const processChild of children) terminate(processChild, "SIGKILL");
  }, 2000);
}
function interrupt() {
  interrupted = true;
  process.exitCode = 130;
  stopChildren();
}
process.on("SIGINT", interrupt);
process.on("SIGTERM", interrupt);
const deadline = setTimeout(() => {
  timedOut = true;
  stopChildren();
}, 50 * 60_000);
try {
  // Do not silently test an unrelated process already listening on our port.
  let occupied = false;
  try { await fetch(origin, { signal: AbortSignal.timeout(1000) }); occupied = true; } catch { /* Expected. */ }
  if (occupied) throw new Error(`${origin} is already occupied; stop that server first.`);
  const mode = process.env.QA_SERVER_MODE === "dev" ? ["dev", "--webpack"] : ["start"];
  const server = child(["node_modules/next/dist/bin/next", ...mode, "--hostname", "127.0.0.1", "--port", "3199"], {
    stdio: ["ignore", "pipe", "pipe"],
    env: qaProcessEnv(),
  });
  for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => { serverLog = (serverLog + chunk).slice(-200_000); });
  let ready = false;
  for (let attempt = 0; attempt < 90 && !timedOut && !interrupted; attempt++) {
    if (server.exitCode !== null) throw new Error(`Server exited (${server.exitCode}).\n${serverLog}`);
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(5000) });
      if (response.ok) { ready = true; break; }
    } catch { /* Wait for readiness, bounded by request and suite deadlines. */ }
    await delay(500);
  }
  if (interrupted || timedOut) throw new Error("QA run cancelled before test startup.");
  if (!ready) throw new Error(`Server did not become ready.\n${serverLog}`);
  const runner = child(["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: qaProcessEnv({ PLAYWRIGHT_BASE_URL: origin }),
  });
  const exitCode = await new Promise((resolve, reject) => { runner.once("error", reject); runner.once("exit", (code) => resolve(code ?? 1)); });
  process.exitCode = timedOut ? 124 : interrupted ? 130 : exitCode;
} catch (error) {
  console.error(error);
  process.exitCode = timedOut ? 124 : interrupted ? 130 : 1;
} finally {
  clearTimeout(deadline);
  stopChildren();
  await delay(750);
  for (const processChild of children) terminate(processChild, "SIGKILL");
  clearTimeout(forceStop);
  await mkdir("test-results", { recursive: true });
  await writeFile("test-results/server.log", serverLog);
  if (timedOut) console.error("QA harness exceeded its 50-minute deadline.");
}
