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
test("audio dedup uses real spoken scripts not new asset identities or re-encoded bytes", () => {
  const root = resolve(".");
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync(resolve("tests/.tmp/audio-dedupe-"));
  try {
    for (const file of [
      "server/catalog.js",
      "server/content-validation.js",
      "server/grading.js",
      "server/content.js",
      "server/audio.js",
      "scripts/validate-content.mjs",
    ]) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      cpSync(join(root, file), join(dir, file));
      assert.deepEqual(
        readFileSync(join(dir, file)),
        readFileSync(join(root, file)),
      );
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
      });
    let r = run();
    assert.equal(r.status, 0, r.stderr);
    const path = join(dir, "content/exams/packs/ibt-current-2026.json"),
      p = JSON.parse(readFileSync(path)),
      l = p.lessons.find((l) => l.id === "ibt-current-2026-v1-u3-l1");
    // Both actual clips discuss an academic activity; keep question/key shape identical.
    const ids = [
      "ibt-current-2026-v1-u3-l2-q3-audio",
      "ibt-current-2026-v1-u3-l2-q6-audio",
    ];
    const controls = ids.map((assetId, i) => ({
      id: l.id + "-topic-" + i,
      kind: "choice",
      prompt: "Listen and choose the topic.",
      source: "Which topic do the speakers discuss?",
      options: ["An academic activity", "A weather warning", "A video game"],
      accepted: ["An academic activity"],
      explanation:
        "Both speakers discuss an academic activity, not weather or a video game.",
      audio: { assetId },
    }));
    l.questions.push(...controls);
    writeFileSync(path, JSON.stringify(p));
    r = run();
    assert.equal(
      r.status,
      0,
      "Distinct real spoken contexts must remain distinct: " + r.stderr,
    );
    const mp = join(dir, "content/audio/manifest.json"),
      m = JSON.parse(readFileSync(mp)),
      alias = structuredClone(m.assets.find((a) => a.id === ids[0])),
      old = readFileSync(join(dir, "content/audio", alias.sha256 + ".wav"));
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
    alias.sha256 = createHash("sha256").update(changed).digest("hex");
    alias.durationMs = inspectWav(changed).durationMs;
    alias.id += "-copy";
    m.assets.push(alias);
    writeFileSync(join(dir, "content/audio", alias.sha256 + ".wav"), changed);
    writeFileSync(mp, JSON.stringify(m));
    l.questions.push({
      ...structuredClone(controls[0]),
      id: l.id + "-topic-copy",
      audio: { assetId: alias.id },
    });
    writeFileSync(path, JSON.stringify(p));
    r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Duplicate contextual question/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
