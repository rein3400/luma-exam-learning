import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { createApp } from "../../server/app.js";
const root = path.resolve(fileURLToPath(new URL("../../", import.meta.url))),
  clock = path.join(root, "tests/.tmp/review-clock-v7.json");
assert.equal(path.resolve(process.cwd()), root);
assert.equal(process.env.HOST, "127.0.0.1");
assert.equal(process.env.PORT, "4327");
assert.equal(process.env.APP_ORIGIN, "http://127.0.0.1:4327");
assert.equal(
  path.resolve(process.env.DB_PATH),
  path.join(root, "tests/.tmp/e2e-reviews-v7.sqlite"),
);
fs.mkdirSync(path.dirname(clock), { recursive: true });
if (!fs.existsSync(clock))
  fs.writeFileSync(clock, JSON.stringify({ nowMs: Date.now() }));
const now = () => {
  const { nowMs } = JSON.parse(fs.readFileSync(clock, "utf8"));
  assert.ok(Number.isSafeInteger(nowMs) && nowMs >= 0);
  return nowMs;
};
const c = createApp({ dbPath: process.env.DB_PATH, now }),
  dist = path.resolve(process.env.STATIC_DIR || "dist");
assert.ok(fs.existsSync(path.join(dist, "index.html")));
c.app.use("/api", (_req, res) =>
  res.status(404).json({ error: "Endpoint tidak ditemukan." }),
);
c.app.use(express.static(dist, { index: "index.html" }));
c.app.use((_req, res) => res.sendFile(path.join(dist, "index.html")));
const server = c.app.listen(4327, "127.0.0.1", () =>
  console.log(
    "Isolated review fixture ready at4327; native PID " + process.pid,
  ),
);
let stopping = false;
function close() {
  if (stopping) return;
  stopping = true;
  server.close(() => {
    c.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on("SIGTERM", close);
process.on("SIGINT", close);
