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
test("the real content CLI rejects a word clone despite a changed legal prefix cue", () => {
  const tmp = resolve(root, "tests/.tmp");
  mkdirSync(tmp, { recursive: true });
  const dir = mkdtempSync(join(tmp, "word-dedupe-"));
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
    const path = join(dir, "content/exams/packs/ibt-current-2026.json"),
      p = JSON.parse(readFileSync(path, "utf8"));
    const l = p.lessons.find((l) => l.id === "ibt-current-2026-v1-u2-l1"),
      q = structuredClone(l.questions[0]);
    q.id += "-duplicate";
    q.completion = { prefix: "st", missingLetters: 3 };
    l.questions.push(q);
    writeFileSync(path, JSON.stringify(p));
    const invalid = run();
    assert.equal(
      invalid.status,
      1,
      "A changed mask for the same context and word must not count as unique content",
    );
    assert.match(invalid.stderr, /Duplicate contextual question/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
