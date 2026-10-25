import { readFileSync } from "node:fs";
import { gradeAnswer, validWordCompletion } from "./grading.js";
import { resolveAudio } from "./audio.js";
const competencies = new Set(
  JSON.parse(
    readFileSync(
      new URL("../content/exams/competencies.json", import.meta.url),
      "utf8",
    ),
  ).map((c) => c.id),
);
const invalid = (message) => {
  throw Object.assign(new Error(`Content pack invalid: ${message}`), {
    code: "CONTENT_PACK_INVALID",
  });
};
const text = (x, label, max = 12000) => {
  if (typeof x !== "string" || !x.trim() || x.length > max) invalid(label);
};
const list = (x, label, empty = false) => {
  if (!Array.isArray(x) || (!empty && !x.length)) invalid(label);
};
const object = (x, label) => {
  if (!x || typeof x !== "object" || Array.isArray(x)) invalid(label);
};
const fields = (x, allowed, label) => {
  object(x, label);
  if (Object.keys(x).some((k) => !allowed.includes(k)))
    invalid(`${label}: unsupported field`);
};
export function containsSpokenWord(speech, word) {
  if (
    typeof speech !== "string" ||
    typeof word !== "string" ||
    !/^[a-z]+$/i.test(word)
  )
    return false;
  const normalized = speech
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'");
  const boundary = String.raw`[\p{L}\p{M}\p{N}_'-]`;
  return new RegExp(
    `(?<!${boundary})${word.toLowerCase()}(?!${boundary})`,
    "u",
  ).test(normalized);
}
export function validateCoursePack(pack, courseId) {
  object(pack, "schema");
  if (pack.courseId !== courseId || !/^[a-z0-9-]+$/.test(courseId))
    invalid("course identity");
  if (!/^[a-z0-9.-]{1,40}$/.test(pack.revision ?? "")) invalid("revision");
  if (pack.availability !== "preview")
    invalid("availability must be honest preview");
  text(pack.provenance, "provenance");
  text(pack.coverageNote, "coverage note");
  list(pack.units, "units");
  list(pack.lessons, "lessons");
  list(pack.stimuli, "stimuli", true);
  const ids = new Set(),
    unitIds = new Set(),
    stimulusIds = new Set();
  const id = (value, label) => {
    if (
      typeof value !== "string" ||
      !value.startsWith(`${courseId}-${pack.revision}-`) ||
      !/^[a-z0-9.-]+$/.test(value)
    )
      invalid(`${label} id`);
    if (ids.has(value)) invalid(`duplicate id: ${value}`);
    ids.add(value);
  };
  for (const s of pack.stimuli) {
    fields(s, ["id", "title", "body", "sentences"], "stimulus schema");
    id(s.id, "stimulus");
    text(s.title, "stimulus title", 200);
    text(s.body, "stimulus body");
    if (s.sentences !== undefined) {
      list(s.sentences, "source sentences");
      if (s.sentences.length > 8) invalid("source sentence limit");
      for (const sentence of s.sentences) {
        fields(sentence, ["id", "text"], "sentence schema");
        id(sentence.id, "sentence");
        text(sentence.text, "sentence text", 1000);
      }
      const words = (x) => x.replace(/\s+/g, " ").trim();
      if (words(s.sentences.map((p) => p.text).join(" ")) !== words(s.body))
        invalid("sentences do not reconstruct source body");
    }
    stimulusIds.add(s.id);
  }
  for (const u of pack.units) {
    id(u.id, "unit");
    unitIds.add(u.id);
    text(u.title, "unit title", 200);
    text(u.subtitle, "unit subtitle", 300);
    text(u.guide, "unit guide");
    if (!["green", "orange", "blue", "violet"].includes(u.color))
      invalid("unit color");
  }
  for (const lesson of pack.lessons) {
    id(lesson.id, "lesson");
    if (!unitIds.has(lesson.unitId)) invalid("unknown unit reference");
    for (const k of ["title", "description", "objective"])
      text(lesson[k], `lesson ${k}`);
    list(lesson.competencyIds, "competency list");
    if (lesson.competencyIds.some((c) => !competencies.has(c)))
      invalid("unknown competency");
    list(lesson.questions, "questions");
    for (const q of lesson.questions) {
      fields(
        q,
        [
          "id",
          "kind",
          "prompt",
          "source",
          "options",
          "tokens",
          "accepted",
          "explanation",
          "stimulusIds",
          "answerPolicy",
          "completion",
          "audio",
        ],
        "question schema",
      );
      id(q.id, "question");
      if (!["choice", "arrange", "text", "evidence", "word"].includes(q.kind))
        invalid("unsupported activity kind");
      text(q.prompt, "prompt", 500);
      text(q.explanation, "explanation");
      if (typeof q.source !== "string") invalid("source");
      if (q.stimulusIds !== undefined) {
        list(q.stimulusIds, "stimulus references");
        if (
          q.stimulusIds.some((s) => !stimulusIds.has(s)) ||
          new Set(q.stimulusIds).size !== q.stimulusIds.length
        )
          invalid("unknown or duplicate stimulus reference");
      }
      if (!q.source.trim() && !q.stimulusIds?.length)
        invalid("missing source or stimulus");
      let audio;
      if (q.audio !== undefined) {
        fields(q.audio, ["assetId"], "audio reference");
        if (!["choice", "text"].includes(q.kind) || q.stimulusIds !== undefined)
          invalid("audio activity schema");
        if (
          q.kind === "text" &&
          (q.answerPolicy?.normalization !== "case-space" ||
            q.answerPolicy?.maxWords !== 1)
        )
          invalid("audio text requires one-word case-space policy");
        try {
          audio = resolveAudio(q.audio.assetId);
        } catch {
          invalid("unknown audio reference");
        }
      }
      if (q.kind === "word") {
        fields(q.completion, ["prefix", "missingLetters"], "word completion");
        if (!validWordCompletion(q.completion)) invalid("word completion");
        if (q.source.length > 12000 || q.source.split("{{word}}").length !== 2)
          invalid("word context requires one marker");
        if (q.answerPolicy !== undefined) invalid("word schema");
      } else if (q.completion !== undefined)
        invalid("completion on non-word activity");
      list(q.accepted, "accepted answers");
      for (const a of q.accepted) text(a, "accepted answer", 200);
      if (audio && q.kind === "text") {
        const spoken = audio.transcript.map((t) => t.text).join(" ");
        if (q.accepted.some((a) => !containsSpokenWord(spoken, a)))
          invalid("audio text key must be a complete heard alphabetic word");
      }
      if (
        q.kind === "word" &&
        q.accepted.some(
          (a) =>
            !/^[a-z]+$/.test(a) ||
            !a.startsWith(q.completion.prefix) ||
            a.length !==
              q.completion.prefix.length + q.completion.missingLetters,
        )
      )
        invalid("word key does not match cue");
      if (new Set(q.accepted).size !== q.accepted.length)
        invalid("duplicate accepted answer");
      if (q.kind === "choice" || q.kind === "evidence") {
        list(q.options, "choice options");
        if (
          q.options.length < 2 ||
          q.options.length > 6 ||
          new Set(q.options).size !== q.options.length
        )
          invalid("choice options");
        q.options.forEach((o) => text(o, "choice option", 200));
        if (q.accepted.length !== 1 || !q.options.includes(q.accepted[0]))
          invalid("accepted answer key outside options");
        if (q.tokens !== undefined || q.answerPolicy !== undefined)
          invalid("choice schema");
      } else if (q.options !== undefined)
        invalid("options on non-choice activity");
      if (q.kind === "evidence") {
        const sources = (q.stimulusIds ?? []).map((id) =>
          pack.stimuli.find((s) => s.id === id),
        );
        if (!sources.length || sources.some((s) => !s?.sentences?.length))
          invalid("evidence requires segmented source references");
        const available = sources.flatMap((s) =>
          s.sentences.map((sentence) => sentence.id),
        );
        if (
          q.options.length !== available.length ||
          q.options.some((id) => !available.includes(id))
        )
          invalid("evidence options must cover referenced source sentences");
      }
      if (q.kind === "arrange") {
        list(q.tokens, "arrangement tokens");
        if (q.tokens.length > 30) invalid("arrangement tokens limit");
        q.tokens.forEach((t) => text(t, "token", 60));
        for (const a of q.accepted)
          if (
            JSON.stringify(a.split(/\s+/).sort()) !==
            JSON.stringify([...q.tokens].sort())
          )
            invalid("arrangement token multiplicity");
      } else if (q.tokens !== undefined)
        invalid("tokens on non-arrangement activity");
      if (q.answerPolicy !== undefined) {
        fields(q.answerPolicy, ["normalization", "maxWords"], "answer policy");
        if (
          q.kind !== "text" ||
          q.answerPolicy.normalization !== "case-space" ||
          !Number.isInteger(q.answerPolicy.maxWords) ||
          q.answerPolicy.maxWords < 1 ||
          q.answerPolicy.maxWords > 30
        )
          invalid("answer policy");
        if (
          q.accepted.some(
            (a) => a.trim().split(/\s+/).length > q.answerPolicy.maxWords,
          )
        )
          invalid("answer key exceeds word limit");
      }
      for (const a of q.accepted)
        if (!gradeAnswer(q, q.kind === "arrange" ? a.split(/\s+/) : a))
          invalid("accepted answer fails real grader");
    }
  }
  for (const u of unitIds)
    if (!pack.lessons.some((l) => l.unitId === u)) invalid("empty unit");
  return pack;
}
