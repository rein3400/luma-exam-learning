import React, { useEffect, useRef, useState } from "react";
import "../audio.css";
export default function AudioPrompt({ attemptId, question, onListened }) {
  const media = useRef(null),
    active = useRef(true),
    [ready, setReady] = useState(false),
    [playing, setPlaying] = useState(false),
    [heard, setHeard] = useState(false),
    [error, setError] = useState(false),
    [time, setTime] = useState(0);
  const src = `/api/attempts/${encodeURIComponent(attemptId)}/audio/${encodeURIComponent(question.id)}`;
  useEffect(() => {
    active.current = true;
    onListened(false);
    const el = media.current;
    return () => {
      active.current = false;
      el?.pause();
    };
  }, [onListened]);
  function failed() {
    if (!active.current) return;
    setError(true);
    setReady(false);
    setPlaying(false);
    setHeard(false);
    onListened(false);
  }
  async function play(restart = false) {
    const el = media.current;
    if (!el) return;
    if (restart || el.ended) el.currentTime = 0;
    try {
      await el.play();
    } catch {
      failed();
    }
  }
  function retry() {
    setError(false);
    setReady(false);
    setHeard(false);
    setTime(0);
    onListened(false);
    media.current?.load();
  }
  const seconds = Math.floor(question.audio.durationMs / 1000),
    clock = (s) =>
      `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <section
      className="audio-player"
      data-testid="audio-player"
      aria-label="Pemutar audio latihan"
    >
      <div className="audio-top">
        <span className="audio-label">DENGARKAN DULU</span>
        <span className="audio-badge">Suara sintetis · Inggris AS</span>
      </div>
      <audio
        ref={media}
        src={src}
        preload="metadata"
        onCanPlay={() => {
          if (active.current) {
            setReady(true);
            setError(false);
          }
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => {
          if (active.current) {
            setPlaying(false);
            setHeard(true);
            onListened(true);
          }
        }}
        onError={failed}
      />
      <div className="audio-controls">
        <button
          className="btn primary"
          type="button"
          aria-label={playing ? "Jeda audio" : "Putar audio"}
          disabled={!ready || error}
          onClick={() => (playing ? media.current.pause() : play())}
        >
          <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
          {playing ? "JEDA" : heard ? "PUTAR LAGI" : "PUTAR AUDIO"}
        </button>
        <button
          className="btn ghost"
          type="button"
          aria-label="Ulang dari awal"
          disabled={!ready || error}
          onClick={() => play(true)}
        >
          ULANG DARI AWAL
        </button>
      </div>
      <div className="audio-timeline">
        <progress
          max={question.audio.durationMs / 1000}
          value={time}
          aria-label="Kemajuan audio"
        />
        <span aria-hidden="true">
          {clock(time)} / {clock(seconds)}
        </span>
      </div>
      {error ? (
        <div className="audio-error" data-testid="audio-error" role="alert">
          <p>Audio belum bisa diputar. Muat ulang audio sebelum menjawab.</p>
          <button type="button" className="btn ghost" onClick={retry}>
            Coba muat audio lagi
          </button>
        </div>
      ) : (
        <p className="audio-status" role="status">
          {!ready
            ? "Memuat audio…"
            : heard
              ? question.kind === "text"
                ? "Audio selesai. Tulis jawabanmu; kamu boleh memutar ulang."
                : "Audio selesai. Pilih jawaban; kamu boleh memutar ulang."
              : playing
                ? "Sedang diputar… Dengarkan sampai selesai."
                : "Putar sampai selesai sebelum menjawab. Kamu boleh mengulang."}
        </p>
      )}
    </section>
  );
}
