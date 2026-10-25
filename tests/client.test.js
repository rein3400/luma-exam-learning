import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../src/api.js";
test("client bounds an unacknowledged request and reports a retryable timeout", async () => {
  const old = globalThis.fetch;
  globalThis.fetch = async (_url, options) =>
    options.signal
      ? new Promise((_resolve, reject) =>
          options.signal.addEventListener(
            "abort",
            () =>
              reject(
                Object.assign(new Error("aborted"), { name: "AbortError" }),
              ),
            { once: true },
          ),
        )
      : new Response("{}");
  try {
    await assert.rejects(() => api("/test", { timeoutMs: 15 }), /lama|waktu/i);
  } finally {
    globalThis.fetch = old;
  }
});
test("client rejects HTML200 instead of accepting a fake successful JSON acknowledgement", async () => {
  const old = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response("<html>upstream error</html>", {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  try {
    await assert.rejects(
      () =>
        api("/attempts/test/answer", { method: "POST", body: { answer: "x" } }),
      /dibaca|JSON|respons/i,
    );
  } finally {
    globalThis.fetch = old;
  }
});
