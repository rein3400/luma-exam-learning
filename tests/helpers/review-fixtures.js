import request from "supertest";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
export async function learner(app) {
  const credentials = {
      name: "Review Learner",
      email: `review-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    },
    agent = request.agent(app);
  const r = await agent.post("/api/auth/register").send(credentials);
  assert.equal(r.status, 201);
  return {
    agent,
    user: r.body.user,
    cookie: r.headers["set-cookie"][0].split(";")[0],
    credentials,
  };
}
export async function select(agent, id) {
  const r = await agent.post(`/api/courses/${id}/select`).send({});
  assert.equal(r.status, 200);
}
export async function begin(agent, lesson, mode = "learn") {
  const r = await agent.post(`/api/lessons/${lesson.id}/start`).send({ mode });
  assert.equal(r.status, 201);
  return r.body;
}
export async function answer(agent, state, lesson, wrong = false) {
  const q = lesson.questions.find((q) => q.id === state.question.id);
  assert.ok(q);
  const payload = {
    step: state.step,
    answer: wrong
      ? "__wrong__"
      : q.kind === "arrange"
        ? q.accepted[0].split(/\s+/)
        : q.accepted[0],
    requestId: randomUUID(),
  };
  const r = await agent.post(`/api/attempts/${state.id}/answer`).send(payload);
  assert.equal(r.status, 200);
  assert.equal(r.body.correct, !wrong);
  const read = await agent.get(`/api/attempts/${state.id}`);
  assert.equal(read.status, 200);
  return { state: read.body, receipt: r.body, payload, attemptId: state.id };
}
export async function finish(agent, state, lesson) {
  let result;
  for (let i = 0; i < lesson.questions.length + 5 && !state.completed; i++) {
    result = await answer(agent, state, lesson);
    state = result.state;
  }
  assert.equal(state.completed, true);
  return result;
}
export async function dashboard(agent) {
  const r = await agent.get("/api/dashboard");
  assert.equal(r.status, 200);
  return r.body;
}
