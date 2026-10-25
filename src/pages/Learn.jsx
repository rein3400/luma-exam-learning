import React, { useState } from "react";
import { Icon, Mascot, Modal } from "../components/UI";
export default function Learn({ data, onStart, busy }) {
  const [guide, setGuide] = useState(null),
    current = data.units
      .flatMap((u) => u.lessons)
      .find((l) => l.status === "current");
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SETIAP LANGKAH BERARTI</span>
          <h1>Rute belajarmu</h1>
        </div>
        <span className="course-count">
          {data.completedLessons} / {data.totalLessons} selesai
        </span>
      </div>
      {data.course?.availability !== "legacy" && (
        <section className="course-context">
          <div>
            <span className="eyebrow">{data.course?.name}</span>
            <strong>Latihan kecil menuju tujuan besar.</strong>
          </div>
          <p data-testid="course-coverage">{data.course?.coverageNote}</p>
          <a href="#/courses">
            Ganti jalur <Icon name="arrow" size={15} />
          </a>
        </section>
      )}
      <div className="mobile-goal">
        <Icon name="practice" filled size={20} />
        <span>Target harian</span>
        <strong>
          {data.todayXp}/{data.user.dailyGoal} XP
        </strong>
      </div>
      {data.units.map((u, i) => (
        <section
          className={`unit unit-${u.color} ${u.lessons.length < 3 ? "short-path" : ""}`}
          key={u.id}
          aria-label={`Unit ${u.number}: ${u.title}`}
        >
          <header className="unit-header">
            <div>
              <span>UNIT {u.number}</span>
              <h2>{u.title}</h2>
              <p>{u.subtitle}</p>
            </div>
            <button
              aria-label={`Panduan unit ${u.number}`}
              className="guide-button"
              onClick={() => setGuide(u)}
            >
              <Icon name="guide" size={22} />
              <span>PANDUAN</span>
            </button>
          </header>
          <div className="learning-path">
            <div className="path-line" aria-hidden="true" />
            {u.lessons.map((l, j) => (
              <div className={`path-step offset-${j} ${l.status}`} key={l.id}>
                {l.id === current?.id && (
                  <span className="start-tag">
                    {data.activeAttempts.some(
                      (a) => a.lesson_id === l.id && a.mode === "learn",
                    )
                      ? "LANJUTKAN"
                      : "MULAI DI SINI"}
                  </span>
                )}
                <button
                  className={`lesson-node ${l.status}`}
                  disabled={busy || l.status === "locked"}
                  aria-label={`${l.status === "done" ? "Ulangi" : l.status === "locked" ? "Terkunci:" : "Mulai"} ${l.title}`}
                  onClick={() => onStart(l.id)}
                >
                  <span>
                    <Icon
                      name={
                        l.status === "locked"
                          ? "lock"
                          : l.status === "done"
                            ? "check"
                            : j === 2
                              ? "flag"
                              : "star"
                      }
                      size={32}
                      filled={l.status === "current" && j !== 2}
                    />
                  </span>
                </button>
                <strong className="node-label">{l.title}</strong>
                <span className="node-meta">
                  {l.status === "locked"
                    ? "Selesaikan langkah sebelumnya"
                    : l.status === "done"
                      ? "Selesai · boleh diulang"
                      : `${l.questions} tantangan`}
                </span>
              </div>
            ))}
            <div className="path-buddy" aria-hidden="true">
              <Mascot size={i === 0 ? 126 : 100} />
              {i === 0 && (
                <span>
                  Aku temani,
                  <br />
                  pelan-pelan ya!
                </span>
              )}
            </div>
            <div className="unit-finish">
              <Icon name="leaf" size={23} />
              <span>
                {u.lessons.every((l) => l.status === "done")
                  ? "Unit tuntas. Kamu berkembang!"
                  : "Satu langkah lebih dekat."}
              </span>
            </div>
          </div>
        </section>
      ))}
      {guide && (
        <Modal title={`Panduan: ${guide.title}`} onClose={() => setGuide(null)}>
          <span className="guide-eyebrow">CATATAN KECIL SEBELUM MULAI</span>
          <p className="guide-copy">{guide.guide}</p>
          <div className="guide-tip">
            <Icon name="book" />
            <p>
              Tak perlu hafal semuanya sekarang. Kamu akan menggunakannya
              langsung dalam latihan.
            </p>
          </div>
          <button className="btn primary full" onClick={() => setGuide(null)}>
            SIAP BELAJAR
          </button>
        </Modal>
      )}
    </>
  );
}
