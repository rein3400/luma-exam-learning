# Operasi Pengiriman — unit Reading original Luma

Status: **pratinjau yang diperiksa internal**, bukan materi resmi, simulasi lengkap, skor TOEIC, atau kurikulum yang sudah mendapat persetujuan pedagogis independen.

Course: `toeic-lr`. Unit: `toeic-lr-v1-u2`. Dua pelajaran yang lebih dahulu dipublikasikan tetap utuh; menyelesaikannya membuka unit baru tanpa mereset progress. Unit menambah empat pelajaran, masing-masing enam tantangan, dengan sembilan dokumen original. Tidak ada Listening/audio yang diklaim tersedia.

## Perjalanan belajar

1. **Label dulu, baru berangkat** — pisahkan deadline label, batas penyerahan barang dan waktu tiba yang diminta. Learner memilih bukti dalam notice, menguji rencana operasional dan menafsirkan makna *does not extend*.
2. **Berangkat cepat belum tentu cocok** — gabungkan kebutuhan kemasan, berat, waktu siap, booking dan janji tiba. Layanan yang lebih cepat tetap tidak tepat jika harus menggulung poster yang wajib rata.
3. **Harga awal bukan biaya akhir** — cocokkan budget dan deadline dengan ongkos transport serta jumlah peti yang eksplisit. Satu stand membutuhkan satu peti sendiri; total biaya bukan hanya angka pada judul penawaran.
4. **Perubahan terakhir sebelum pameran** — transfer ke tiga dokumen: booking awal, aturan venue baru, dan batas perubahan carrier. Learner mengambil keputusan sebelum petunjuk bukti, lalu membedakan aturan yang diketahui dari durasi setup yang belum diberikan.

Kompetensi yang dipakai: READ-01, READ-02, READ-04, LEX-01, EXAM-01 dan EXAM-04 sesuai lesson. Ini pilihan pedagogis Luma, bukan daftar task resmi tambahan.

## Interaksi dan penilaian

- Delapan tantangan meminta satu kalimat bukti dari dokumen yang dirujuk. Kalimat ditampilkan dalam urutan sumber dan isinya harus merekonstruksi body dokumen.
- Dua belas pilihan terarah melatih keputusan, interpretasi aturan dan distractor substantif; empat jawaban singkat mengikuti batas kata/format.
- ID bukti dinilai secara persis di server. Huruf besar, tanda baca tambahan, array atau kutipan bebas tidak dapat menyamar sebagai ID yang benar.
- Jawaban singkat berbasis kata secara eksplisit meminta kata dari dokumen; format waktu memakai HH:MM 24 jam. Toleransi case/spasi tidak berarti menerima semua sinonim.
- Feedback bukti menampilkan kutipan yang tertangkap di snapshot attempt, bukan ID internal atau kalimat dari katalog yang sudah berubah.
- Salah/requeue, hati, XP, receipt idempotensi, ownership dan snapshot tetap mengikuti aturan aplikasi. Akurasi latihan bukan estimasi skor ujian.

## Pemeriksaan isi dan batasnya

Setiap pertanyaan baru dibaca bersama sumber, kunci dan alasan jawabannya oleh implementing agent. Tiga perbaikan sebelum rilis: kebutuhan satu peti untuk setiap stand dibuat eksplisit; waktu tiba dijadikan requested delivery window yang cocok dengan janji carrier; instruksi jawaban kata dijelaskan sebagai pengambilan kata dari dokumen. Regression tests mengikat ketentuan peti dan perhitungan biaya ke teks nyata, bukan hanya kunci yang ditulis penulis.

Upaya audit AI terpisah tidak berjalan karena kegagalan provider. Karena itu **tidak ada approval independen** yang diklaim. Catatan pemeriksaan internal dan bukti aktual tersedia di workspace `qa/v3/`; data QA/database dan raw research tidak dimasukkan ke paket source.

Seluruh latihan diuji lewat grader dan API nyata. Browser memeriksa pilihan bukti, keyboard/touch, gagal-submit/retry, reload, quote feedback, completion dan unlock. Bukti teknis ini tidak membuktikan efektivitas belajar, retensi atau kesetaraan dengan tes resmi. Kurikulum mendalam dan media lengkap untuk semua jalur tetap merupakan pekerjaan lanjutan.
