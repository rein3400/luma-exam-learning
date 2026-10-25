import { spawn } from "node:child_process";
const children = [
  spawn(process.execPath, ["--watch", "server/index.js"], {
    stdio: "inherit",
    env: { ...process.env, PORT: "3344" },
  }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js"], {
    stdio: "inherit",
  }),
];
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, () => {
    children.forEach((c) => c.kill());
    process.exit();
  });
children.forEach((c) =>
  c.on("error", (e) => {
    console.error(e.message);
    process.exitCode = 1;
  }),
);
