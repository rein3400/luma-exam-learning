import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { resolve, join, dirname, relative, sep, basename } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
export function copyV18Runtime(destination) {
  const root = resolve("."),
    fixture = join(root, "tests/fixtures/runtime-v1.8"),
    dest = resolve(destination),
    within = relative(root, dest).split(sep).join("/");
  assert.ok(within.startsWith("tests/.tmp/") || within.startsWith("qa/"));
  const m = JSON.parse(readFileSync(join(fixture, "manifest.json")));
  assert.equal(m.release, "1.8.0");
  assert.equal(Object.keys(m.files).length, 44);
  assert.equal(m.sharedDigestFiles.length, 24);
  assert.equal(new Set(m.sharedDigestFiles).size, 24);
  const shared = new Set(m.sharedDigestFiles);
  for (const [p, h] of Object.entries(m.files)) {
    assert.match(p, /^(?:server|content)\/[a-zA-Z0-9_./-]+$/);
    assert.ok(!p.split("/").includes(".."));
    assert.match(h, /^[a-f0-9]{64}$/);
    let from = join(fixture, p);
    if (shared.has(p)) {
      assert.match(p, /^content\/audio\/[a-f0-9]{64}\.wav$/);
      assert.equal(basename(p, ".wav"), h);
      from = join(root, p);
    }
    const data = readFileSync(from);
    assert.equal(createHash("sha256").update(data).digest("hex"), h, p);
    const target = join(dest, p);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(from, target);
    assert.deepEqual(readFileSync(target), data);
  }
  for (const p of shared) assert.ok(Object.hasOwn(m.files, p));
  return m;
}
