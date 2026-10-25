import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
export const AUDIO_DIRECTORY = fileURLToPath(
  new URL("../content/audio/", import.meta.url),
);
const manifest = JSON.parse(
  readFileSync(
    new URL("../content/audio/manifest.json", import.meta.url),
    "utf8",
  ),
);
const invalid = (message) => {
  throw Object.assign(new Error("Audio invalid: " + message), {
    code: "AUDIO_INVALID",
  });
};
export function inspectWav(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 44 || buffer.length > 3000000)
    invalid("size");
  if (
    buffer.toString("ascii", 0, 4) !== "RIFF" ||
    buffer.toString("ascii", 8, 12) !== "WAVE" ||
    buffer.readUInt32LE(4) !== buffer.length - 8
  )
    invalid("RIFF envelope");
  let fmt, data;
  for (let at = 12; at < buffer.length;) {
    if (at + 8 > buffer.length) invalid("chunk header");
    const size = buffer.readUInt32LE(at + 4),
      kind = buffer.toString("ascii", at, at + 4),
      end = at + 8 + size + (size % 2);
    if (end > buffer.length) invalid("chunk boundary");
    const part = buffer.subarray(at + 8, at + 8 + size);
    if (kind === "fmt ") {
      if (fmt) invalid("duplicate format");
      fmt = part;
    }
    if (kind === "data") {
      if (data) invalid("duplicate data");
      data = part;
    }
    at = end;
  }
  if (
    !fmt ||
    ![16, 18].includes(fmt.length) ||
    fmt.readUInt16LE(0) !== 1 ||
    fmt.readUInt16LE(2) !== 1 ||
    fmt.readUInt32LE(4) !== 22050 ||
    fmt.readUInt32LE(8) !== 44100 ||
    fmt.readUInt16LE(12) !== 2 ||
    fmt.readUInt16LE(14) !== 16 ||
    (fmt.length === 18 && fmt.readUInt16LE(16) !== 0)
  )
    invalid("PCM format");
  if (!data || !data.length || data.length % 2) invalid("PCM frames");
  const sampleRate = 22050,
    frames = data.length / 2,
    durationMs = Math.round((frames * 1000) / sampleRate);
  if (durationMs < 1000 || durationMs > 60000) invalid("duration");
  let energy = 0,
    clipped = 0;
  for (let i = 0; i < data.length; i += 2) {
    const value = data.readInt16LE(i);
    energy += value * value;
    if (Math.abs(value) >= 32760) clipped++;
  }
  const rms = Math.sqrt(energy / frames) / 32768,
    clippedFraction = clipped / frames;
  if (rms <= 0.001 || clippedFraction >= 0.01) invalid("silence or clipping");
  return { sampleRate, frames, durationMs, rms, clippedFraction };
}
export function resolveAudio(assetId) {
  const a = manifest.assets.find((a) => a.id === assetId);
  if (!a) invalid("unknown reference");
  return {
    assetId: a.id,
    sha256: a.sha256,
    durationMs: a.durationMs,
    transcript: a.transcript.map(({ speaker, text }) => ({ speaker, text })),
  };
}
export function createAudioStore({ directory = AUDIO_DIRECTORY } = {}) {
  return {
    fileFor(audio) {
      if (
        !audio ||
        typeof audio.sha256 !== "string" ||
        !/^[a-f0-9]{64}$/.test(audio.sha256) ||
        !Number.isInteger(audio.durationMs) ||
        audio.durationMs < 1000 ||
        audio.durationMs > 60000
      )
        invalid("captured metadata");
      const file = resolve(directory, audio.sha256 + ".wav");
      let stats;
      try {
        stats = statSync(file);
      } catch {
        invalid("file unavailable");
      }
      if (!stats.isFile() || stats.size < 44 || stats.size > 3000000)
        invalid("file size");
      let bytes;
      try {
        bytes = readFileSync(file);
      } catch {
        invalid("file unavailable");
      }
      if (createHash("sha256").update(bytes).digest("hex") !== audio.sha256)
        invalid("file digest");
      if (inspectWav(bytes).durationMs !== audio.durationMs)
        invalid("file duration");
      return file;
    },
  };
}
const strict = (v, keys) => {
  if (
    !v ||
    typeof v !== "object" ||
    Array.isArray(v) ||
    Object.keys(v).length !== keys.length ||
    keys.some((k) => !Object.hasOwn(v, k))
  )
    invalid("manifest fields");
};
const text = (v, max) => {
  if (typeof v !== "string" || !v.trim() || v.length > max)
    invalid("manifest text");
};
export function validateAudioManifest(
  value,
  { directory = AUDIO_DIRECTORY } = {},
) {
  strict(value, ["version", "assets"]);
  if (
    value.version !== 1 ||
    !Array.isArray(value.assets) ||
    !value.assets.length ||
    value.assets.length > 5000
  )
    invalid("manifest version or assets");
  const ids = new Set(),
    hashes = new Set(),
    store = createAudioStore({ directory });
  for (const a of value.assets) {
    strict(a, ["id", "transcript", "sha256", "durationMs", "provenance"]);
    text(a.id, 90);
    if (!/^[a-z0-9-]+$/.test(a.id) || ids.has(a.id) || hashes.has(a.sha256))
      invalid("asset identity");
    ids.add(a.id);
    hashes.add(a.sha256);
    text(a.provenance, 2000);
    if (
      !Array.isArray(a.transcript) ||
      !a.transcript.length ||
      a.transcript.length > 8
    )
      invalid("transcript");
    for (const t of a.transcript) {
      strict(t, ["speaker", "voice", "text"]);
      text(t.speaker, 80);
      text(t.voice, 100);
      text(t.text, 1200);
    }
    store.fileFor(a);
  }
  return true;
}
validateAudioManifest(manifest);
export const defaultAudioStore = createAudioStore();
