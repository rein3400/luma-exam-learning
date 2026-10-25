import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { resolve } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import {
  readFileSync,
  mkdirSync,
  cpSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import * as audio from "../server/audio.js";
const manifest = JSON.parse(
  readFileSync(new URL("../content/audio/manifest.json", import.meta.url)),
);
const clone = () => structuredClone(manifest);
const invalid = (e) => e.code === "AUDIO_INVALID";
test("audio manifest enforces exact structure and declared file integrity", () => {
  assert.equal(
    typeof audio.validateAudioManifest,
    "function",
    "Missing audio manifest admission",
  );
  assert.equal(audio.validateAudioManifest(clone()), true);
  const mutants = [
    (m) => (m.version = 2),
    (m) => (m.extra = "hidden"),
    (m) => m.assets.push(structuredClone(m.assets[0])),
    (m) => (m.assets[0].sha256 = m.assets[0].sha256.toUpperCase()),
    (m) => (m.assets[0].id = "../outside"),
    (m) => (m.assets[0].durationMs = "5000"),
    (m) => m.assets[0].durationMs++,
    (m) => (m.assets[0].path = "elsewhere"),
    (m) => (m.assets[0].transcript = []),
    (m) => (m.assets[0].transcript[0].text = ""),
    (m) => (m.assets[0].transcript[0].voice = ""),
    (m) => (m.assets[0].transcript[0].secret = "hidden"),
    (m) => (m.assets[0].provenance = ""),
    (m) => (m.assets[0].sha256 = "0".repeat(64)),
  ];
  for (const mutate of mutants) {
    assert.equal(audio.validateAudioManifest(clone()), true);
    const m = clone();
    mutate(m);
    assert.throws(() => audio.validateAudioManifest(m), invalid);
  }
  assert.throws(() => audio.resolveAudio("unknown"), invalid);
});
test("audio store bounds file allocation before reading oversized media", () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync("tests/.tmp/media-size-");
  cpSync(audio.AUDIO_DIRECTORY, dir, { recursive: true });
  const store = audio.createAudioStore({ directory: dir }),
    a = audio.resolveAudio(manifest.assets[0].id),
    file = join(dir, a.sha256 + ".wav"),
    read = fs.readFileSync;
  let calls = 0;
  try {
    assert.ok(store.fileFor(a));
    fs.truncateSync(file, 3000001);
    fs.readFileSync = (path, ...args) => {
      if (resolve(String(path)) === resolve(file)) calls++;
      return read(path, ...args);
    };
    syncBuiltinESMExports();
    assert.throws(() => store.fileFor(a), invalid);
    assert.equal(calls, 0, "Oversized file must be rejected before allocation");
  } finally {
    fs.readFileSync = read;
    syncBuiltinESMExports();
    rmSync(dir, { recursive: true, force: true });
  }
});
test("copied audio store rejects missing corrupt or traversal metadata then recovers original bytes", () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync("tests/.tmp/media-");
  cpSync(audio.AUDIO_DIRECTORY, dir, { recursive: true });
  const store = audio.createAudioStore({ directory: dir }),
    a = audio.resolveAudio(manifest.assets[0].id),
    path = join(dir, a.sha256 + ".wav"),
    bytes = readFileSync(path);
  try {
    assert.ok(store.fileFor(a));
    unlinkSync(path);
    assert.throws(() => store.fileFor(a), invalid);
    writeFileSync(path, bytes);
    assert.ok(store.fileFor(a));
    const bad = Buffer.from(bytes);
    bad[bad.length - 2] ^= 1;
    writeFileSync(path, bad);
    assert.throws(() => store.fileFor(a), invalid);
    writeFileSync(path, bytes);
    assert.ok(store.fileFor(a));
    for (const value of [
      { ...a, sha256: "../manifest" },
      { ...a, durationMs: a.durationMs + 1 },
      { ...a, durationMs: true },
    ])
      assert.throws(() => store.fileFor(value), invalid);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
