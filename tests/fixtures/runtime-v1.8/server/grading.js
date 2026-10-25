export function normalizeAnswer(value) {
  return typeof value === "string"
    ? value
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[.,!?;:]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}
export function validWordCompletion(c) {
  return Boolean(
    c &&
    typeof c === "object" &&
    !Array.isArray(c) &&
    typeof c.prefix === "string" &&
    /^[a-z]{1,12}$/.test(c.prefix) &&
    Number.isInteger(c.missingLetters) &&
    c.missingLetters >= 1 &&
    c.missingLetters <= 12 &&
    c.prefix.length + c.missingLetters <= 20,
  );
}
export function gradeAnswer(question, answer) {
  if (question.kind === "word") {
    if (
      typeof answer !== "string" ||
      answer.length > 200 ||
      !validWordCompletion(question.completion) ||
      !Array.isArray(question.accepted)
    )
      return false;
    const value = answer.trim().toLowerCase(),
      cue = question.completion;
    return (
      /^[a-z]+$/.test(value) &&
      value.length === cue.prefix.length + cue.missingLetters &&
      value.startsWith(cue.prefix) &&
      question.accepted.includes(value)
    );
  }
  if (question.kind === "evidence")
    return (
      typeof answer === "string" &&
      answer.length <= 200 &&
      Array.isArray(question.options) &&
      question.options.includes(answer) &&
      Array.isArray(question.accepted) &&
      question.accepted.includes(answer)
    );
  if (question.kind === "arrange") {
    if (
      !Array.isArray(answer) ||
      answer.some((x) => typeof x !== "string") ||
      answer.length !== question.tokens.length
    )
      return false;
    if (
      JSON.stringify([...answer].sort()) !==
      JSON.stringify([...question.tokens].sort())
    )
      return false;
    answer = answer.join(" ");
  } else if (typeof answer !== "string" || answer.length > 200) return false;
  if (question.kind === "choice" && !question.options.includes(answer))
    return false;
  if (question.answerPolicy) {
    const policy = question.answerPolicy;
    if (
      question.kind !== "text" ||
      policy.normalization !== "case-space" ||
      !Number.isInteger(policy.maxWords) ||
      policy.maxWords < 1 ||
      policy.maxWords > 30
    )
      return false;
    const normalize = (x) =>
      x.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
    const normalized = normalize(answer);
    if (!normalized || normalized.split(" ").length > policy.maxWords)
      return false;
    return question.accepted.some((x) => normalize(x) === normalized);
  }
  return question.accepted.some(
    (x) => normalizeAnswer(x) === normalizeAnswer(answer),
  );
}
export function answerLabel(question) {
  const key = question.accepted[0];
  if (question.kind !== "evidence") return key;
  const sentence = (question.stimuli ?? [])
    .flatMap((s) => s.sentences ?? [])
    .find((s) => s.id === key);
  if (!sentence)
    throw new Error("Evidence answer is missing from the captured source");
  return sentence.text;
}
export function publicQuestion({
  id,
  kind,
  prompt,
  source,
  options,
  tokens,
  stimuli,
  answerPolicy,
  completion,
  audio,
}) {
  return {
    id,
    kind,
    prompt,
    source,
    ...(kind === "word" && completion
      ? {
          completion: {
            prefix: completion.prefix,
            missingLetters: completion.missingLetters,
          },
        }
      : {}),
    ...(audio
      ? { audio: { durationMs: audio.durationMs, synthetic: true } }
      : {}),
    ...(options ? { options: [...options] } : {}),
    ...(tokens ? { tokens: [...tokens] } : {}),
    ...(stimuli?.length
      ? {
          stimuli: stimuli.map(({ id, title, body, sentences }) => ({
            id,
            title,
            body,
            ...(kind === "evidence" && sentences
              ? { sentences: sentences.map(({ id, text }) => ({ id, text })) }
              : {}),
          })),
        }
      : {}),
    ...(answerPolicy
      ? {
          answerPolicy: {
            normalization: answerPolicy.normalization,
            maxWords: answerPolicy.maxWords,
          },
        }
      : {}),
  };
}
