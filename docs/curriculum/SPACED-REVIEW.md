# Ulasan berselang tingkat pelajaran

## Apa yang ditambahkan

Halaman Latihan merekomendasikan pelajaran berdasarkan **sesi tuntas terakhir** dan tanggal ulasan milik akun pada jalur yang sedang dipilih. Pada delivery fase6, materi tetap36 pelajaran/216 latihan ujian; ulasan tidak dihitung sebagai soal atau lesson baru. Arsip A1 tetap terpisah.

Ini heuristic transparan `lesson-spaced-v1`, bukan model AI, diagnosis per-kompetensi, bukti retensi jangka panjang, atau prediksi skor resmi. Tidak ada notifikasi/cron/email baru: jadwal dibaca ketika pengguna membuka app.

## Aturan

- Sesi tuntas pertama yang bersih: ulas kembali pada hari WIB berikutnya.
- Ulasan bersih ketika sudah waktunya: jeda naik menjadi3,7, lalu14 hari. Setelah itu batasnya tetap14 hari, dihitung dari hari penyelesaian aktual.
- Sesi tuntas dengan satu atau lebih kesalahan: disarankan untuk penguatan hari itu. Kesalahan yang sudah dikoreksi lewat antrean tetap dicatat sebagai kesalahan sesi tersebut.
- Setelah penguatan bersih: kembali ke jeda satu hari. Ini bukan jalan pintas ke interval panjang.
- Ulasan bersih terlalu awal tidak menaikkan tahap atau menggeser deadline yang sudah ada. Mengulang bersih berkali-kali pada hari sama tidak memperpanjang jeda.
- Tidak ada kewajiban menyelesaikan semua ulasan sebelum meneruskan materi baru. Tidak ada hukuman tambahan karena melewati tanggal.

Tanggal memakai hari belajar WIB/Asia Jakarta yang sama dengan streak. Status jatuh tempo berubah pada batas hari tersebut, bukan berdasarkan timezone browser. Pembelajaran yang masih berlangsung belum mengubah jadwal; rekomendasi menggunakan hasil sesi yang benar-benar tuntas.

## Progress lama dan isolasi

Pelajaran lama yang sudah selesai tetapi belum memiliki catatan jadwal diberi label **belum dijadwalkan**. App tidak mengarang tanggal ulasan, jumlah kesalahan, atau kelemahan historis. GET dashboard hanya membaca; satu sesi baru yang benar-benar selesai memulai jadwal.

Rekomendasi dibatasi ke akun dan course yang dipilih serta pelajaran yang sudah dipelajari. Menyelesaikan attempt course lain setelah mengganti pilihan tetap memperbarui jadwal course asal snapshot, bukan course baru. Lesson terkunci/planned tidak masuk rekomendasi.

Urutan: penguatan berdasarkan kesalahan, ulasan jatuh tempo, lalu awal jadwal untuk pelajaran lama. Di dalam kelompok, tanggal dan posisi course membuat urutan deterministik. Jadwal mendatang tetap terlihat; daftar latihan manual tidak dihapus.

## Reward dan transaksi

Tombol Ulas memakai mode practice existing: tidak kehilangan hati, tanpa XP/unlock, dan penyelesaian memulihkan satu hati hingga maksimum lima. Streak mengikuti aturan sebelumnya. Practice pada lesson current yang belum dipelajari tetap dapat memulihkan hati, tetapi tidak membuat jadwal atau membuka materi.

Jadwal hanya disimpan dalam transaksi completion yang sama dengan attempt, progress, reward dan receipt. Replay identik tidak memperbarui jadwal kembali. Kegagalan INSERT maupun UPDATE jadwal diuji agar seluruh completion/penyembuhan/reward terkait ikut rollback, lalu request yang sama bisa berhasil setelah gangguan hilang.

Tabel tambahan `lesson_reviews` menyimpan tahap internal, due day, hari kenaikan tahap, waktu completion terakhir dan jumlah kesalahan sesi. Tidak menyimpan jawaban pengguna baru atau kunci tambahan. Dashboard tidak mengirim tahap internal, snapshot, kunci, rationale atau data akun lain.

## Batas bukti

Policy diperiksa lewat kalender/timing native; alur nyata memakai HTTP, SQLite dan UI desktop/320px. Waktu pada fixture browser diinjeksi melalui factory existing di launcher test tersendiri, dengan guard normal dan database terisolasi. Tidak ada endpoint pengatur waktu pada aplikasi produksi.

Fixture backend1.5 yang dibekukan membuat progress dan word attempt bermakna sebelum upgrade; source backend lama benar-benar dipakai, bukan current code yang diberi label lama. Browser baseline juga dibuat oleh producer lama lewat API sungguhan, bukan insert progress manual.

Review kode dan perilaku tetap internal, bukan approval pedagogis independen. Pada fase6, kurikulum panjang, audio/recording, speaking dan feedback writing masih pekerjaan terpisah. Listening awal pada fase7 didokumentasikan di `FIRST-LISTENING-UNIT.md`; policy review tidak berubah.
