import React, { useState } from "react";
import { api } from "../api";
import { Brand, Mascot, Icon } from "../components/UI";
export default function Auth({ onAuthenticated }) {
  const [mode, setMode] = useState("register"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [show, setShow] = useState(false),
    [goal, setGoal] = useState(20);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await api(`/auth/${mode}`, {
        method: "POST",
        body: { ...data, ...(mode === "register" ? { dailyGoal: goal } : {}) },
      });
      onAuthenticated(r.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Brand />
        <button
          className="btn ghost"
          onClick={() => {
            setMode(mode === "register" ? "login" : "register");
            setError("");
          }}
        >
          {mode === "register" ? "SUDAH PUNYA AKUN?" : "BUAT AKUN BARU"}
        </button>
      </header>
      <main className="auth-main">
        <section className="auth-story">
          <div className="speech-tag">Pelan-pelan juga sampai.</div>
          <div className="auth-mascot">
            <span className="orbit orbit-one">hello!</span>
            <Mascot size={255} />
            <span className="orbit orbit-two">halo!</span>
          </div>
          <h1>
            Langkah kecil.
            <br />
            <span>Dunia lebih luas.</span>
          </h1>
          <p>
            Bahasa Inggris jadi kebiasaan kecil yang seru.
            <br />
            Satu pelajaran, satu pencapaian baru.
          </p>
          <div className="auth-benefits">
            <span>
              <Icon name="check" />
              Latihan singkat
            </span>
            <span>
              <Icon name="check" />
              Progress milikmu
            </span>
          </div>
        </section>
        <section className="auth-form-area">
          <span className="eyebrow">BAHASA INGGRIS · UNTUK PEMULA</span>
          <h2>
            {mode === "register"
              ? "Mulai cerita barumu."
              : "Senang kamu kembali!"}
          </h2>
          <p>
            {mode === "register"
              ? "Buat akun, lalu ambil langkah pertamamu."
              : "Masuk dan lanjutkan langkah terakhir."}
          </p>
          <form onSubmit={submit} key={mode}>
            {mode === "register" && (
              <label>
                Nama panggilan
                <input
                  name="name"
                  autoComplete="nickname"
                  placeholder="Panggil kamu siapa?"
                  minLength={2}
                  maxLength={40}
                  required
                  disabled={busy}
                />
              </label>
            )}
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                required
                maxLength={254}
                disabled={busy}
              />
            </label>
            <label htmlFor="password">Kata sandi</label>
            <div className="password-field">
              <input
                id="password"
                name="password"
                type={show ? "text" : "password"}
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                placeholder="Minimal 10 karakter"
                minLength={10}
                maxLength={128}
                required
                disabled={busy}
              />
              <button
                type="button"
                aria-label={
                  show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                onClick={() => setShow(!show)}
              >
                <Icon name="eye" size={22} />
              </button>
            </div>
            {mode === "register" && (
              <fieldset className="goals">
                <legend>Target kecilmu setiap hari</legend>
                <div>
                  {[10, 20, 30].map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      className={goal === n ? "goal selected" : "goal"}
                      aria-pressed={goal === n}
                      onClick={() => setGoal(n)}
                    >
                      <strong>{n} XP</strong>
                      <span>{["Santai", "Konsisten", "Semangat"][i]}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn primary full" type="submit" disabled={busy}>
              {busy ? "SEBENTAR…" : mode === "register" ? "BUAT AKUN" : "MASUK"}
              <Icon name="arrow" size={19} />
            </button>
          </form>
          <p className="auth-note">
            Akun disimpan di server Luma, bukan akun Duolingo. Gunakan kata
            sandi khusus untuk versi awal ini. Verifikasi email dan reset kata
            sandi belum tersedia.
          </p>
        </section>
      </main>
      <footer className="auth-footer">
        Dibuat untuk langkah pertamamu.{" "}
        <span>Konten orisinal · Tidak berafiliasi dengan Duolingo</span>
      </footer>
    </div>
  );
}
