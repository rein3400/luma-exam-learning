# iBT — Kata pulih, pesan terbaca

## Status dan batas

Unit original ini menambah empat pelajaran, masing-masing enam latihan, pada `ibt-current-2026`. Dua pelajaran terpublikasi tetap utuh. Unit ini merupakan learning preview: bukan keseluruhan kurikulum, section resmi, simulasi adaptif, atau prediksi skor.

Pada snapshot sumber primer yang diteliti, ETS mencantumkan **Complete the Words**, **Read in Daily Life**, dan **Read an Academic Passage** pada Reading, serta **Build a Sentence** pada Writing.[26] Hubungan keluarga tugas tersebut memberi arah latihan, bukan validasi eksternal untuk implementasi atau soal Luma.

Latihan Luma hanya memulihkan satu kata per layar. Panjang cue dibuat untuk scaffolding; tidak diklaim meniru aturan penghilangan huruf, jumlah celah, timing atau adaptivitas tugas resmi. Susun kata merupakan bridge tertutup, bukan penilaian menulis bebas.

## Progression

1. **Potongan kata, konteks utuh** — enam kata dari konteks kampus/observasi. Pelajar menggabungkan arti, struktur kalimat, awalan tetap, dan jumlah huruf: fungsi tempat, gambar tata letak, verb setelah modal, adjective, passive, dan noun jamak.
2. **Pesan kampus: tujuan dan tindakan** — dua pesan tentang draft poster dan final submission. Bedakan tujuan pengumpulan awal, tahapan yang sudah selesai, rencana revisi, dan tenggat akhir. Pemulihan noun `revision` menjadi transfer dari konteks revisi, bukan pengulangan verb dengan cue ambigu.
3. **Gagasan akademik dan fungsinya** — satu passage pendek tentang produk modular, ditampilkan sebagai tiga paragraph blocks. Latih gagasan utama, definisi, vocabulary in context, fungsi batasan, plural components, dan paraphrase tanpa menaikkan kekuatan klaim. Tiga paragraph cards bukan tiga passage independen.
4. **Rangkai respons dari informasi** — notice workshop menulis. Ambil persyaratan peserta dan batas kegiatan, susun opsi permintaan bersyarat serta pertanyaan tertanam, lalu bedakan checklist dari personal feedback. Materi tentang workshop tidak berarti app sudah memberi essay feedback.

Komposisi terukur dari pack: sembilan `word`, delapan `choice`, tiga `evidence`, dua `text`, dan dua `arrange`. Enam stimulus blocks mewakili dua pesan, satu passage tiga paragraf, dan satu notice. Sembilan konteks kata berdiri sendiri; tidak ditambah sebagai sembilan section ujian.

## Kontrak interaksi dan penilaian

- Awalan terlihat tetapi tidak dapat diedit. Isi hanya huruf yang hilang; UI menampilkan jumlah huruf. Kata penuh yang ditempel tidak diam-diam dipotong menjadi tail yang terlihat valid.
- Client mengirim **kata lengkap** berupa prefix + tail; server tetap menentukan benar/salah. Metadata cue bukan answer key.
- `word` menerima huruf A–Z, dengan case dan spasi tepi diabaikan. Panjang/prefix harus tepat; tanda baca, angka, spasi internal, array dan tail saja ditolak oleh grader.
- Public projection hanya membawa salinan `{prefix, missingLetters}`. Accepted words, rationale dan snapshot tetap private sampai feedback yang semestinya.
- Kesalahan mengurangi satu hati dan masuk ulang ke antrean. Feedback menyebut kata lengkap, bukan huruf akhir saja. Receipt, snapshot dan reward memakai jalur transaksi existing, bukan penilaian client baru.
- Short answer meminta span kata berurutan. `revision checklist` dan head noun `checklist` sama-sama diterima. Susun pertanyaan menyatakan pembukaan tetap `Could you tell me` agar tidak menuntut satu urutan tersembunyi.

## Review internal

Semua 24 soal diperiksa terhadap konteks, distractor, kunci, alternative completion/arrangement dan instruksi jawabannya. Koreksi kandidat meliputi:

- Pola `describe ... as` memperjelas adjective `reliable`.
- Cue awal `rev___` untuk aksi perubahan dapat mengundang kata lain seperti `revamp`; tugas diubah menjadi noun `revi____` dan konteks updated version, dengan kunci `revision`.
- Cue `compon____` memperjelas komponen jamak tanpa mengundang `composites`.
- Paraphrase mempertahankan hubungan `depends on`, tidak menambahkan modal `should`.
- Pembukaan pertanyaan tertanam dan aturan copied phrase dibuat eksplisit.

Pemeriksaan key melalui grader, dedup mask yang berbeda, schema, API snapshot/replay/ownership dan alur browser adalah bukti teknis. Review ini **internal**, bukan approval pedagogis independen atau kalibrasi psikometrik. Passage dan pesan merupakan bahan latihan original, bukan sumber fakta ilmiah atau bank ujian resmi.

Lihat `docs/plans/ibt-word-recovery-phase-5.md` untuk acceptance contract dan `docs/VERIFICATION-PHASE5.md` untuk hasil release yang terikat ke source.

## Sources

[26] https://www.ets.org/toefl/test-takers/ibt/about/content.html — ibt-content
