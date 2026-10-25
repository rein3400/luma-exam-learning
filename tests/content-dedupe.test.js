import test from "node:test";
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  cpSync,
  rmSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const root = fileURLToPath(new URL("../", import.meta.url));
test("the real content CLI rejects an evidence clone despite renamed source and segment IDs", () => {
  const tmp = resolve(root, "tests/.tmp");
  mkdirSync(tmp, { recursive: true });
  const dir = mkdtempSync(join(tmp, "content-dedupe-"));
  try {
    for (const name of [
      "server/catalog.js",
      "server/content-validation.js",
      "server/grading.js",
      "server/content.js",
      "server/audio.js",
      "scripts/validate-content.mjs",
    ]) {
      const target = join(dir, name);
      mkdirSync(dirname(target), { recursive: true });
      cpSync(join(root, name), target);
      assert.deepEqual(readFileSync(target), readFileSync(join(root, name)));
    }
    cpSync(join(root, "content"), join(dir, "content"), {
      recursive: true,
    });
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({ type: "module" }),
    );
    const run = () =>
      spawnSync(process.execPath, ["scripts/validate-content.mjs"], {
        cwd: dir,
        encoding: "utf8",
      });
    const valid = run();
    assert.equal(valid.status, 0, valid.stderr);
    assert.equal(JSON.parse(valid.stdout).previewQuestions, 288);
    const path = join(dir, "content/exams/packs/toeic-lr.json"),
      p = JSON.parse(readFileSync(path, "utf8"));
    const l = p.lessons.find((l) => l.id === "toeic-lr-v1-u2-l1"),
      q = structuredClone(l.questions.find((q) => q.kind === "evidence")),
      map = new Map();
    q.id += "-duplicate";
    q.stimulusIds = q.stimulusIds.map((id) => {
      const s = structuredClone(p.stimuli.find((s) => s.id === id));
      s.id += "-duplicate";
      for (const row of s.sentences) {
        const original = row.id;
        row.id += "-duplicate";
        map.set(original, row.id);
      }
      p.stimuli.push(s);
      return s.id;
    });
    q.options = q.options.map((id) => map.get(id));
    q.accepted = q.accepted.map((id) => map.get(id));
    assert.ok(q.options.every(Boolean) && q.accepted.every(Boolean));
    l.questions.push(q);
    writeFileSync(path, JSON.stringify(p));
    const invalid = run();
    assert.equal(
      invalid.status,
      1,
      "A renamed evidence clone must not count as unique content",
    );
    assert.match(invalid.stderr, /Duplicate contextual question/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
