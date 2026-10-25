import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
export function copyPreviousRuntime(destination) {
  const base = resolve("tests/fixtures/runtime-v1.4"),
    m = JSON.parse(readFileSync(join(base, "manifest.json"), "utf8"));
  assert.equal(m.release, "1.4.0");
  assert.equal(Object.keys(m.files).length, 9);
  for (const [relative, expected] of Object.entries(m.files)) {
    assert.ok(
      relative.startsWith("server/") && !relative.split("/").includes(".."),
    );
    const bytes = readFileSync(join(base, relative));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expected);
    const target = join(destination, relative);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(base, relative), target);
    assert.deepEqual(readFileSync(target), bytes);
  }
  return m;
}
