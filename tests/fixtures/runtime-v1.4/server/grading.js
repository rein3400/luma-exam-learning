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
export function gradeAnswer(question, answer) {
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
}) {
  return {
    id,
    kind,
    prompt,
    source,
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
