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
import { resolve, join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { inspectWav } from "../server/audio.js";
test("typed audio dedup rejects a renamed re-encoded spoken clone through the complete real CLI closure", () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync(resolve("tests/.tmp/audio-text-dedupe-"));
  try {
    for (const p of [
      "server/catalog.js",
      "server/content-validation.js",
      "server/grading.js",
      "server/content.js",
      "server/audio.js",
      "scripts/validate-content.mjs",
    ]) {
      mkdirSync(dirname(join(dir, p)), { recursive: true });
      cpSync(p, join(dir, p));
      assert.deepEqual(readFileSync(join(dir, p)), readFileSync(p));
    }
    cpSync("content", join(dir, "content"), { recursive: true });
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({ type: "module" }),
    );
    const run = () =>
      spawnSync(process.execPath, ["scripts/validate-content.mjs"], {
        cwd: dir,
        encoding: "utf8",
        timeout: 20000,
      });
    let r = run();
    assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(r.stdout).typedAudioQuestions, 24);
    assert.equal(JSON.parse(r.stdout).previewQuestions, 288);
    const pp = join(dir, "content/exams/packs/ielts-academic.json"),
      pack = JSON.parse(readFileSync(pp)),
      lesson = pack.lessons.find((l) => l.id === "ielts-academic-v1-u3-l1"),
      original = lesson.questions[0],
      mp = join(dir, "content/audio/manifest.json"),
      m = JSON.parse(readFileSync(mp)),
      a = structuredClone(
        m.assets.find((a) => a.id === original.audio.assetId),
      ),
      old = readFileSync(join(dir, "content/audio", a.sha256 + ".wav"));
    let dh;
    for (let at = 12; at < old.length;) {
      const size = old.readUInt32LE(at + 4);
      if (old.toString("ascii", at, at + 4) === "data") {
        dh = at;
        assert.equal(at + 8 + size, old.length);
      }
      at += 8 + size + (size % 2);
    }
    assert.ok(dh);
    const changed = Buffer.concat([old, Buffer.alloc(4410)]);
    changed.writeUInt32LE(changed.length - 8, 4);
    changed.writeUInt32LE(old.readUInt32LE(dh + 4) + 4410, dh + 4);
    a.sha256 = createHash("sha256").update(changed).digest("hex");
    a.durationMs = inspectWav(changed).durationMs;
    a.id += "-copy";
    m.assets.push(a);
    writeFileSync(join(dir, "content/audio", a.sha256 + ".wav"), changed);
    writeFileSync(mp, JSON.stringify(m));
    lesson.questions.push({
      ...structuredClone(original),
      id: lesson.id + "-clone",
      audio: { assetId: a.id },
    });
    writeFileSync(pp, JSON.stringify(pack));
    r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Duplicate contextual question/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
