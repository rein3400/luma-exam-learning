# Blueprint format ujian — dasar kurikulum Luma

Status: **riset format resmi terverifikasi; pilihan varian produk sudah dikonfirmasi Ren; lihat SCOPE-DECISIONS.md**. Snapshot sumber: 24 Oktober 2026. Dokumen ini bukan bank soal, bukan materi resmi ETS/IELTS, dan bukan bukti implementasi engine ujian.

## Kesimpulan yang mengubah desain

1. Empat nama ujian tidak dapat direpresentasikan oleh satu course generic. Ada pilihan varian di dalam ITP, TOEIC, dan IELTS yang mengubah cakupan materi serta interaksi.[27][11][16]
2. Blueprint iBT harus menggunakan format produksi yang berlaku sekarang, bukan contoh lama yang kebetulan terindeks. Halaman produksi ETS menampilkan tugas seperti Complete the Words, Write an Email, Listen and Repeat, dan Take an Interview; skala skor telah diperbarui pada Januari 2026.[26][34]
3. Engine belajar harian dan simulasi ujian harus dibedakan. Usulan produk: micro-drill membangun subskill; practice task dan simulation mempertahankan tuntutan tugas yang dituju. Semua pembagian unit, cerita, latihan dan mastery di dokumen kurikulum adalah rancangan Luma, bukan struktur course yang diterbitkan lembaga ujian.

## TOEFL ITP

### Fakta resmi

Level 1 mencakup Listening Comprehension, Structure and Written Expression, serta Reading Comprehension: 140 pertanyaan, waktu administrasi 115 menit, rentang total 310–677. Level 2 memiliki 95 pertanyaan, 70 menit, rentang total 200–500; bagian akhirnya disebut Reading and Vocabulary.[27]

Ada Speaking tambahan untuk versi digital Level 1 atau Level 2, berisi read aloud, dua independent speaking tasks dan satu integrated speaking task. Karena merupakan opsi terpisah, kata “ITP” saja tidak mengunci apakah produk harus menyediakan jalur Speaking tersebut.[27]

### Implikasi kurikulum — usulan

- Bangun fondasi sentence structure, grammatical relationships, vocabulary in context, pemahaman percakapan dan bacaan.
- Jangan menerjemahkan “Written Expression” menjadi kursus essay secara otomatis. Jalur dasar yang diumumkan ETS berbentuk multiple choice.[27]
- Pisahkan identitas Level 1 dan Level 2, walaupun subskill foundation dapat dipakai bersama. Kesulitan dan panjang latihan tidak dibedakan hanya dengan mengganti label level.
- Belajar grammar tidak berhenti di mengingat rumus: learner menunjuk head noun/verb, menjelaskan distractor, lalu menerapkan konsep pada kalimat baru.
- Speaking digital, jika dipilih, mendapatkan aktivitas dan rubric sendiri; bukan ditandai selesai karena pengguna mengetik transkrip.

## TOEFL iBT — format saat ini

### Fakta resmi

Halaman produksi ETS mengelompokkan tugas berikut:[26]

- Reading: **Complete the Words; Read in Daily Life; Read an Academic Passage**.[26]
- Listening: **Listen and Choose a Response; Listen to a Conversation; Listen to an Announcement; Listen to an Academic Talk**.[26]
- Writing: **Build a Sentence; Write an Email; Write for an Academic Discussion**.[26]
- Speaking: **Listen and Repeat; Take an Interview**.[26]

ETS menyebut bahwa waktu dan jumlah item dapat bervariasi karena tes beradaptasi. Angka base pada tabel tidak boleh diperlakukan sebagai janji panjang setiap rute ujian.[26]

Skala terbaru menggunakan 1–6 dengan increment 0.5; sumber perubahan membedakan laporan ujian sebelum dan sesudah 21 Januari 2026. Halaman konten juga menyebut skor overall pembanding 0–120 selama periode transisi dua tahun setelah Januari 2026.[34][26]

### Implikasi kurikulum — usulan

- Simpan `exam_version`, task family dan source revision. Jangan mencampurkan susunan legacy iBT dengan course saat ini tanpa label dan keputusan produk eksplisit.
- Sentence building bukan sekadar terjemahan: learner perlu membuat respons gramatikal dan sesuai konteks.
- Pisahkan context recovery pada kata rumpang, pragmatics daily/campus communication, academic comprehension, email purpose/tone, pengembangan argumen dan produksi lisan.
- Adaptive learning Luma tidak sama dengan adaptive testing ETS. Jangan mengklaim reproduksi algoritme/skalibrasi resmi dari rule routing sederhana.
- Belum ada dasar untuk mengonversi persentase benar atau XP Luma langsung menjadi skor iBT. Feedback belajar dan estimasi readiness harus diberi batas yang jelas.

## TOEIC

### Fakta resmi

Listening & Reading memiliki dua section berisi 100 pertanyaan masing-masing, dengan Listening 45 menit dan Reading 75 menit. Part 1–4 adalah Photographs, Question-Response, Conversations, Talks; Part 5–7 adalah Incomplete Sentences, Text Completion, Reading Comprehension.[9]

Speaking dan Writing dapat diambil bersama atau terpisah. Speaking memiliki 11 pertanyaan dan mencakup read aloud, picture description, responses to questions, responses using provided information, serta opinion. Writing memiliki delapan pertanyaan: sentence based on picture, written-request responses dan opinion essay.[11]

### Implikasi kurikulum — usulan

- Pilihan “TOEIC LR” versus “TOEIC LR + SW” perlu eksplisit; jangan diam-diam menghapus speaking/writing dari tujuan produk.
- Konteks workplace dipakai untuk tugas bermakna: memahami agenda, perubahan jadwal, instruksi, permintaan dan korespondensi; bukan daftar kosakata tanpa penggunaan.
- Item berbagi passage/audio memakai stimulus group dengan urutan dan konteks yang tetap utuh.
- Picture tasks memerlukan media yang benar-benar tersedia dan bisa dibaca. Audio-only items tidak boleh diklaim sebagai listening ketika produk hanya menampilkan transkrip.
- Retensi dan kemampuan membaca dokumen baru harus dinilai terpisah dari pengenalan soal yang pernah dilihat.

## IELTS

### Fakta resmi

Academic dan General Training berbagi bagian Listening dan Speaking, tetapi Reading dan Writing berbeda.[16]

Materi contoh resmi mencakup format jawaban di luar MCQ, termasuk matching, labelling dan completion. Reading juga membedakan True/False/Not Given dari Yes/No/Not Given.[25]

Academic Writing Task 1 meminta deskripsi informasi visual seperti graph, table, chart atau diagram. General Training Task 1 meminta surat sebagai respons terhadap suatu situasi; Task 2 berupa essay yang merespons sudut pandang, argumen atau masalah.[25][14]

### Implikasi kurikulum — usulan

- Pertahankan Academic dan General Training sebagai cabang, bukan satu jalur dengan task pertama yang diganti pada akhir course.
- Latih perbedaan antara “bertentangan dengan bukti” dan “tidak dinyatakan”, serta antara informasi faktual dan pandangan penulis.
- Long-form writing memerlukan rubric dan feedback yang menjelaskan alasannya. Kesamaan dengan model answer bukan ukuran kebenaran tunggal.
- Speaking membutuhkan perekaman, playback dan evaluasi respons lisan yang jujur; tidak ada skor pronunciation sebelum audio benar-benar dievaluasi.
- Tetapkan aturan jawaban per item: jumlah kata, ejaan, accepted variants, serta hubungan label dengan stimulus. Normalisasi yang mengabaikan semua tanda baca/struktur secara global tidak boleh otomatis diwariskan dari prototype translation.

### Catatan delivery mode

Halaman overview General Training masih memuat keterangan waktu pemindahan jawaban ke answer sheet, sedangkan halaman sample Academic membahas computer delivery dan pilihan Writing on Paper. Karena itu, kebijakan transfer time dan input mode harus dipastikan untuk varian simulasi yang dipilih, bukan digabungkan menjadi satu default universal.[13][25]

## Batas bukti dan adjudikasi sumber

- Pencarian awal mengembalikan beberapa host ETS staging/origin dan angka iBT yang tidak sama dengan halaman produksi yang berhasil diambil. Host tersebut **tidak dijadikan dasar** task registry/aturan ujian di dokumen ini.
- `web_extract` gagal karena backend yang terkonfigurasi hanya mendukung search. Tidak ada perubahan konfigurasi Hermes; body sumber diambil melalui HTTPS langsung dengan verifikasi TLS, disimpan bersama metadata dan hash.
- `ets.org` tanpa `www` memberikan HTTP421 untuk dua halaman ITP. Host produksi `www.ets.org` berhasil; sumber yang disitasi adalah halaman yang body-nya benar-benar diperoleh.
- Dua overview IELTS tidak memuat marker heading panjang yang diharapkan kolektor. Pemeriksaan lanjutan memperlihatkan overview lebih pendek yang menaut ke halaman detail; ini koreksi asumsi ekstraksi, bukan klaim bahwa website diblokir atau materinya hilang.
- Riset ini menetapkan section/task-family yang dipublikasikan pada halaman tersebut. Belum merupakan audit lengkap timing setiap item, seluruh rubric, policy delivery tiap negara, lisensi media, atau kalibrasi skor. Verifikasi detail tersebut menjadi gate sebelum simulator/penilaian dipublikasikan.

## Aset lokal: hanya identifikasi, belum adopsi

Direktori `osgli`, `toeic`, `itp-osee-recon`, `english-with-joy`, dan hasil analisis Duolingo terdeteksi di workspace. Instruksi lokal `D:/Users/stefa/Project/toeic/AGENTS.md:3–5` menetapkan repository itu TOEIC-only. Tidak ada database, kredensial, bank soal atau media yang diimpor, dimodifikasi atau dinyatakan layak pakai melalui langkah ini. Pemanfaatan selanjutnya memerlukan pemeriksaan provenance, izin dan mutu terpisah.

## Keputusan produk yang dikonfirmasi

- ITP: **Level 1 dan Level 2, termasuk Speaking digital**.
- TOEIC: **Listening & Reading serta Speaking & Writing**.
- IELTS: **Academic dan General Training**. Koreksi terakhir Ren menggantikan pilihan awal Academic saja.

Lihat `SCOPE-DECISIONS.md`. Ini keputusan cakupan, bukan klaim course telah tersedia.

Rekomendasi teknis: gunakan iBT format saat ini sebagai default rancangan. Legacy iBT tidak ditambahkan tanpa kebutuhan eksplisit. Rekomendasi ini bukan klaim bahwa course iBT sudah tersedia.

## Sources

[9] https://www.ets.org/toeic/about/listening-reading.html — About the TOEIC Listening and Reading Test
[11] https://www.ets.org/toeic/about/speaking-writing.html — About the TOEIC Speaking and Writing Test
[13] https://ielts.org/take-a-test/test-types/ielts-general-training-test — IELTS General Training test format and sections
[14] https://ielts.org/take-a-test/preparation-resources/sample-test-questions/general-training-test — IELTS General Training sample test questions
[16] https://ielts.org/take-a-test/test-types — IELTS test types: Academic and General Training
[25] https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test — IELTS Academic sample test questions
[26] https://www.ets.org/toefl/test-takers/ibt/about/content.html — ibt-content
[27] https://www.ets.org/toefl/itp/test-content.html — itp-content-www
[34] https://www.ets.org/toefl/institutions/ibt/score-scale-update.html — ibt-score-update
