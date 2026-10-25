const DAY = 86400000;
function validDay(day) {
  if (
    typeof day !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(Date.parse(day + "T00:00:00.000Z")) ||
    new Date(day + "T00:00:00.000Z").toISOString().slice(0, 10) !== day
  )
    throw new TypeError("Invalid review date");
  return day;
}
const addDays = (day, n) =>
  validDay(
    new Date(Date.parse(day + "T00:00:00.000Z") + n * DAY)
      .toISOString()
      .slice(0, 10),
  );
export function nextReview(previous, { day, mistakes }) {
  validDay(day);
  if (!Number.isSafeInteger(mistakes) || mistakes < 0)
    throw new TypeError("Invalid review mistakes");
  if (previous !== null && previous !== undefined) {
    if (
      typeof previous !== "object" ||
      Array.isArray(previous) ||
      !Number.isInteger(previous.stage) ||
      previous.stage < 0 ||
      previous.stage > 4
    )
      throw new TypeError("Invalid review state");
    validDay(previous.dueDay);
    if (previous.lastAdvancedDay !== null) validDay(previous.lastAdvancedDay);
    else if (previous.stage > 0) throw new TypeError("Invalid review state");
  }
  if (mistakes > 0)
    return {
      stage: 0,
      dueDay: day,
      lastAdvancedDay: previous?.lastAdvancedDay ?? null,
    };
  if (!previous || previous.stage === 0)
    return { stage: 1, dueDay: addDays(day, 1), lastAdvancedDay: day };
  if (previous && (previous.dueDay > day || previous.lastAdvancedDay === day))
    return {
      stage: previous.stage,
      dueDay: previous.dueDay,
      lastAdvancedDay: previous.lastAdvancedDay,
    };
  const stage = previous ? Math.min(4, previous.stage + 1) : 1;
  return {
    stage,
    dueDay: addDays(day, [1, 3, 7, 14][stage - 1]),
    lastAdvancedDay: day,
  };
}

export function recordReview(db, userId, lesson, { day, at, mistakes }) {
  const old = db
    .prepare(
      "SELECT stage,due_day,last_advanced_day FROM lesson_reviews WHERE user_id=? AND lesson_id=?",
    )
    .get(userId, lesson.id);
  const previous = old
    ? {
        stage: old.stage,
        dueDay: old.due_day,
        lastAdvancedDay: old.last_advanced_day,
      }
    : null;
  const next = nextReview(previous, { day, mistakes });
  db.prepare(
    "INSERT INTO lesson_reviews(user_id,lesson_id,course_id,stage,due_day,last_advanced_day,last_completed_day,last_completed_at,last_mistakes) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,lesson_id) DO UPDATE SET course_id=excluded.course_id,stage=excluded.stage,due_day=excluded.due_day,last_advanced_day=excluded.last_advanced_day,last_completed_day=excluded.last_completed_day,last_completed_at=excluded.last_completed_at,last_mistakes=excluded.last_mistakes",
  ).run(
    userId,
    lesson.id,
    lesson.courseId,
    next.stage,
    next.dueDay,
    next.lastAdvancedDay,
    day,
    at,
    mistakes,
  );
}
export function reviewSummary(db, userId, course, done, day) {
  validDay(day);
  const rows = new Map(
    db
      .prepare(
        "SELECT lesson_id,stage,due_day,last_completed_day,last_mistakes FROM lesson_reviews WHERE user_id=? AND course_id=?",
      )
      .all(userId, course.id)
      .map((r) => [r.lesson_id, r]),
  );
  const items = course.lessons
    .filter((l) => done.has(l.id))
    .flatMap((l) => {
      const r = rows.get(l.id);
      return r
        ? [
            {
              lessonId: l.id,
              title: l.title,
              status:
                r.stage === 0
                  ? "reinforce"
                  : r.due_day <= day
                    ? "due"
                    : "upcoming",
              dueDay: r.due_day,
              lastCompletedDay: r.last_completed_day,
              lastMistakes: r.last_mistakes,
            },
          ]
        : [
            {
              lessonId: l.id,
              title: l.title,
              status: "baseline",
              dueDay: null,
              lastCompletedDay: null,
              lastMistakes: null,
            },
          ];
    });
  const rank = { reinforce: 0, due: 1, baseline: 2, upcoming: 3 },
    positions = new Map(course.lessons.map((l, i) => [l.id, i]));
  items.sort(
    (a, b) =>
      rank[a.status] - rank[b.status] ||
      (a.dueDay ?? day).localeCompare(b.dueDay ?? day) ||
      positions.get(a.lessonId) - positions.get(b.lessonId),
  );
  return {
    policy: "lesson-spaced-v1",
    today: day,
    dueCount: items.filter((x) => ["reinforce", "due"].includes(x.status))
      .length,
    baselineCount: items.filter((x) => x.status === "baseline").length,
    upcomingCount: items.filter((x) => x.status === "upcoming").length,
    recommendations: items.filter((x) => x.status !== "upcoming"),
    upcoming: items.filter((x) => x.status === "upcoming"),
  };
}
