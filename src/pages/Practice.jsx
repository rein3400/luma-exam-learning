import React from "react";
import { Icon, Mascot } from "../components/UI";
import "../reviews.css";
const reviewDate = (day) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(day + "T00:00:00Z"));
export default function Practice({ data, onStart, busy }) {
  const review = data.review;
  const available = data.units
    .flatMap((u) => u.lessons)
    .filter((l) => l.status !== "locked");
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">TAK ADA LANGKAH YANG SIA-SIA</span>
          <h1>Ulangi. Pahami. Kuasai.</h1>
        </div>
      </div>
      <section className="practice-banner">
        <div>
          <span className="pill">
            <Icon name="heart" filled size={16} /> +1 HATI
          </span>
          <h2>Ruang aman untuk salah.</h2>
          <p>
            Latihan tanpa kehilangan hati.
            <br />
            Selesaikan satu sesi, pulihkan satu hati.
          </p>
        </div>
        <Mascot size={140} />
      </section>
      <section className="review-panel" aria-labelledby="review-heading">
        <div className="review-heading">
          <span className="review-mark">
            <Icon name="book" size={24} />
          </span>
          <div>
            <span className="eyebrow">SEDIKIT DEMI SEDIKIT, DIINGAT LAGI</span>
            <h2 id="review-heading">Ulasan untuk hari ini</h2>
          </div>
        </div>
        {review ? (
          <>
            <p data-testid="review-summary" className="review-summary">
              {review.dueCount} jatuh tempo · {review.baselineCount} belum
              dijadwalkan · Jadwal WIB
            </p>
            <p className="review-intro">
              Pelajaran dengan kesalahan pada sesi tuntas terakhir disarankan
              untuk penguatan. Ulasan bersih berikutnya dijadwalkan bertahap;
              mengulang lebih awal tidak memperpanjang jedanya.
            </p>
            {review.recommendations.length ? (
              <div className="review-list">
                {review.recommendations.map((item) => (
                  <article
                    key={item.lessonId}
                    className={`review-card ${item.status}`}
                    data-review-lesson={item.lessonId}
                  >
                    <div>
                      <span className="review-status">
                        {item.status === "reinforce"
                          ? "Perlu penguatan"
                          : item.status === "baseline"
                            ? "Mulai jadwal ulasan"
                            : "Waktunya diulas"}
                      </span>
                      <h3>{item.title}</h3>
                      <p>
                        {item.status === "baseline"
                          ? "Pelajaran lama ini belum punya catatan jadwal ulasan. Mulai dari satu sesi."
                          : item.status === "reinforce"
                            ? `${item.lastMistakes} kesalahan pada sesi tuntas terakhir. Coba lagi tanpa kehilangan hati.`
                            : `Jadwal ulasan: ${reviewDate(item.dueDay)}.`}
                      </p>
                    </div>
                    <button
                      className="review-start"
                      type="button"
                      disabled={busy}
                      aria-label={`Ulas ${item.title}`}
                      onClick={() => onStart(item.lessonId, "practice")}
                    >
                      ULAS SEKARANG <Icon name="arrow" size={18} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="review-empty" data-testid="review-empty">
                {data.completedLessons === 0
                  ? "Selesaikan satu pelajaran untuk memulai jadwal ulasanmu. Latihan pemulih tetap tersedia di bawah."
                  : "Belum ada ulasan yang perlu dikerjakan sekarang. Kamu tetap boleh berlatih lebih awal."}
              </p>
            )}
            {review.upcoming.length > 0 && (
              <div className="review-upcoming" data-testid="review-upcoming">
                <h3>Berikutnya · {review.upcomingCount} pelajaran</h3>
                {review.upcoming.map((item) => (
                  <article
                    className="review-card upcoming"
                    data-review-lesson={item.lessonId}
                    key={item.lessonId}
                  >
                    <div>
                      <h4>{item.title}</h4>
                      <p>
                        Ulas lagi pada{" "}
                        <strong>{reviewDate(item.dueDay)}</strong>
                      </p>
                    </div>
                    <Icon name="book" size={24} />
                  </article>
                ))}
              </div>
            )}
            <p className="review-disclaimer">
              Jadwal ini panduan latihan tingkat pelajaran, bukan nilai
              penguasaan atau prediksi skor ujian. Ulasan memakai aturan latihan
              pemulih: tanpa XP atau membuka pelajaran baru.
            </p>
          </>
        ) : (
          <p>
            Jadwal ulasan belum tersedia. Muat ulang halaman setelah pembaruan.
          </p>
        )}
      </section>
      <div className="section-label">
        <h2>Pilih latihanmu</h2>
        <span>{available.length} tersedia</span>
      </div>
      <div className="practice-list">
        {available.map((l, i) => (
          <button
            key={l.id}
            className="practice-row"
            onClick={() => onStart(l.id, "practice")}
            disabled={busy}
            aria-label={`Latihan ${l.title}`}
          >
            <span className="practice-icon">
              <Icon name={l.status === "done" ? "book" : "star"} size={27} />
            </span>
            <span>
              <strong>{l.title}</strong>
              <small>
                {l.description} · {l.questions} tantangan
              </small>
            </span>
            <Icon name="arrow" />
          </button>
        ))}
      </div>
      <p className="muted-note">
        Latihan pemulih tidak memberi XP atau membuka pelajaran berikutnya.
        Streak tetap dihitung saat sesi tuntas.
      </p>
    </>
  );
}
