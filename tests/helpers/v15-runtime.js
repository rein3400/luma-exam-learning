import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
export function copyV15Runtime(destination) {
  const base = resolve("tests/fixtures/runtime-v1.5"),
    m = JSON.parse(readFileSync(join(base, "manifest.json"), "utf8"));
  assert.equal(m.release, "1.5.0");
  assert.equal(Object.keys(m.files).length, 17);
  for (const [relative, expected] of Object.entries(m.files)) {
    assert.match(relative, /^(?:server|content\/exams)\/[a-zA-Z0-9_./-]+$/);
    assert.ok(!relative.split("/").includes(".."));
    const data = readFileSync(join(base, relative));
    assert.equal(createHash("sha256").update(data).digest("hex"), expected);
    const target = join(destination, relative);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(base, relative), target);
    assert.deepEqual(readFileSync(target), data);
  }
  return m;
}
