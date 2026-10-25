import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const manifest = JSON.parse(
  readFileSync(new URL("../content/audio/manifest.json", import.meta.url)),
);
let audio;
try {
  audio = await import("../server/audio.js");
} catch (e) {
  if (e.code !== "ERR_MODULE_NOT_FOUND") throw e;
}
test("real original PCM clips resolve to independent digest-pinned metadata", () => {
  assert.ok(audio?.createAudioStore, "Missing audio store");
  const store = audio.createAudioStore();
  assert.equal(manifest.assets.length, 72);
  for (const a of manifest.assets) {
    const captured = audio.resolveAudio(a.id);
    assert.deepEqual(captured, {
      assetId: a.id,
      sha256: a.sha256,
      durationMs: a.durationMs,
      transcript: a.transcript.map(({ speaker, text }) => ({ speaker, text })),
    });
    const file = store.fileFor(captured);
    const bytes = readFileSync(file);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), a.sha256);
    const info = audio.inspectWav(bytes);
    assert.equal(info.durationMs, a.durationMs);
    assert.equal(info.sampleRate, 22050);
    assert.ok(info.rms > 0.001);
    assert.ok(info.clippedFraction < 0.01);
    captured.transcript[0].text = "mutated";
    assert.notEqual(audio.resolveAudio(a.id).transcript[0].text, "mutated");
  }
});
test("PCM parser rejects bounded format and acoustic corruption with valid controls", () => {
  const good = readFileSync(
    new URL(
      "../content/audio/" + manifest.assets[0].sha256 + ".wav",
      import.meta.url,
    ),
  );
  let fmt, data;
  for (let at = 12; at < good.length;) {
    const kind = good.toString("ascii", at, at + 4),
      size = good.readUInt32LE(at + 4);
    if (kind === "fmt ") fmt = at + 8;
    if (kind === "data") data = at + 8;
    at += 8 + size + (size % 2);
  }
  const mutations = [
    (b) => b.write("NOPE", 0),
    (b) => b.writeUInt32LE(4, 4),
    (b) => b.write("NOPE", 8),
    (b) => b.writeUInt16LE(3, fmt),
    (b) => b.writeUInt16LE(2, fmt + 2),
    (b) => b.writeUInt32LE(16000, fmt + 4),
    (b) => b.writeUInt32LE(123, fmt + 8),
    (b) => b.writeUInt16LE(4, fmt + 12),
    (b) => b.writeUInt16LE(8, fmt + 14),
    (b) => b.fill(0, data),
    (b) => {
      for (let i = data; i < b.length; i += 2) b.writeInt16LE(32767, i);
    },
  ];
  for (const mutate of mutations) {
    assert.ok(audio.inspectWav(good).frames > 0);
    const bad = Buffer.from(good);
    mutate(bad);
    assert.throws(
      () => audio.inspectWav(bad),
      (e) => e.code === "AUDIO_INVALID",
      "Malformed PCM must fail closed",
    );
  }
  for (const bad of [
    null,
    "RIFF",
    Buffer.alloc(0),
    good.subarray(0, -1),
    Buffer.alloc(3000001),
  ])
    assert.throws(
      () => audio.inspectWav(bad),
      (e) => e.code === "AUDIO_INVALID",
    );
});
