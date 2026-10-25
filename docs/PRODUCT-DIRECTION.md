# Luma — arah produk: exam preparation dengan pengalaman seperti Duolingo

## Status dan sumber otoritas

Owner requirement: Ren.

Klarifikasi pengguna:
> tujuan kita adalah membuat platform dupe duolingo yang isi materinya khusus untuk belajar itp,ibt,toeic,ielts tentunya materinya akan sangat sangat sangat panjang dan banyak seperti duolingo namun tetep menyenangkan

**Terkonfirmasi:** platform belajar persiapan ITP, iBT, TOEIC dan IELTS; perjalanan belajar sangat luas/panjang dengan banyak materi; pengalaman tetap menyenangkan dan terinspirasi Duolingo.

**Varian dikonfirmasi Ren:** ITP Level 1 dan Level 2 termasuk Speaking digital; TOEIC Listening & Reading serta Speaking & Writing; IELTS Academic dan General Training. IELTS mencakup keduanya sesuai koreksi terakhir, menggantikan pilihan awal Academic saja. iBT memakai format saat ini sebagai default rancangan. Lihat [keputusan scope](./curriculum/SCOPE-DECISIONS.md).

**Belum ditetapkan:** profil pengguna dan level masuk, target skor, jumlah final unit/pelajaran/soal, rubric penilaian, aturan adaptasi, bisnis, serta scope dan acceptance implementasi berikutnya. Rancangan di bawah adalah rekomendasi, bukan fitur yang sudah jadi atau PRD implementasi yang telah disetujui.

`PRD.md` dan `implementation-plan.md` mendokumentasikan prototipe lokal v1 yang telah dibangun. Prototipe itu adalah fondasi teknis dan UX, **bukan produk akhir untuk tujuan ini**. Paket v1 dan evidence lamanya tidak diubah atau diklaim sebagai kelulusan empat jalur ujian.

## Tujuan produk

Membantu pengguna membangun kemampuan yang dibutuhkan untuk ujian pilihannya melalui perjalanan belajar bertahap, kaya latihan, mudah dilanjutkan dan menyenangkan—bukan hanya mengumpulkan XP atau mengerjakan kumpulan tryout.

Empat jalur merupakan arah produk, bukan alasan untuk mengganti nama satu bank soal generic menjadi empat course. Setiap jalur perlu pemetaan kompetensi, strategi, format tugas, tingkat kesulitan, dan evaluasi yang sesuai dengan versi ujian yang dituju. Format/rubrik resmi harus diverifikasi dari sumber primer sebelum kurikulum dikunci.

## Yang tidak dibawa dari asumsi prototipe

- Batas satu course A1, 12 pelajaran dan 72 soal bukan batas produk akhir.
- Tiga interaksi prototipe (pilihan, susun kata, terjemahan) bukan engine lengkap untuk semua kebutuhan ujian.
- Banyak soal atau banyak XP bukan bukti penguasaan dan bukan skor ujian resmi.
- Materi panjang tidak berarti menambah pengulangan filler, variasi kosmetik atau salinan soal yang sama.
- Meniru pengalaman belajar Duolingo tidak berarti menyalin aset, merek, kode atau materi proprietary.
- Tujuan baru tidak dengan sendirinya mengotorisasi publikasi internet, pembelian layanan, pengambilan bank soal pihak lain atau perubahan data pengguna.

## Rekomendasi rancangan pembelajaran

### 1. Kurikulum adalah produk utama

Bangun blueprint kompetensi terlebih dahulu. Setiap unit harus memiliki kemampuan yang bisa ditunjukkan, prasyarat, kesalahan umum, contoh, latihan terbimbing, latihan mandiri, konteks transfer, review dan asesmen. Dokumen kurikulum perlu lebih rinci daripada daftar fitur UI.

Fondasi bahasa yang relevan bisa digunakan bersama, lalu bercabang ke jalur ujian. Pengguna tidak harus dipaksa mengulang materi yang sudah dikuasai. Aturan placement dan mastery tetap perlu dirancang dan divalidasi, bukan ditebak dari XP.

Jumlah materi final mengikuti cakupan kompetensi dan variasi latihan yang diperlukan. Jangan menetapkan ribuan soal sebagai metrik keberhasilan tanpa blueprint dan quality gate.

### 2. Dua lapisan pengalaman

- **Belajar harian:** mulai dari tantangan kecil, beri penjelasan yang terkait kesalahan nyata, lanjutkan ke latihan dan review. Gunakan interaksi yang bervariasi agar materi tidak berubah menjadi membaca teks panjang lalu MCQ terus-menerus.
- **Kesiapan ujian:** bertahap beralih ke tugas autentik yang lebih panjang, latihan section dan simulasi. Microlearning adalah cara membangun kemampuan; bukan alasan menghilangkan tuntutan membaca/mendengar/menulis/berbicara panjang ketika memang diperlukan oleh jalur yang dipilih.

Loop yang diusulkan: tantangan awal → konsep singkat dan contoh → latihan terbimbing → latihan mandiri → review berselang → penerapan pada tugas ujian → evaluasi kelemahan. Ini adaptasi pedagogis untuk bahasa/ujian, bukan impor modul AI-literacy atau rubric HRD.

### 3. Menyenangkan tanpa mengorbankan pembelajaran

Usulan mekanik: learning path yang terasa berkembang, sesi dengan tujuan jelas, feedback suportif, variasi konteks/cerita, checkpoint pencapaian dan review kesalahan yang terasa sebagai kesempatan memperbaiki kemampuan.

XP/streak adalah pendukung kebiasaan. Ukuran utama tetap penguasaan, retensi, transfer ke soal baru dan kesiapan mengerjakan tugas ujian. Aturan hati tidak otomatis dianggap cocok untuk semua latihan atau simulasi; evaluasi terhadap tujuan belajar sebelum mengunci mekaniknya.

### 4. Engine sesuai tugas, bukan satu template untuk semuanya

Petakan kebutuhan interaksi dari blueprint resmi dan kurikulum: teks/passage, audio, pemilihan bukti, pemahaman makna, pengolahan informasi, respons tertulis/lisan, timing dan review. Hanya implementasikan tipe yang memang diperlukan oleh jalur yang disepakati.

Penilaian jawaban objektif harus server-authoritative. Respons terbuka membutuhkan rubric dan evaluasi yang transparan. Feedback otomatis atau estimasi kemampuan tidak boleh dipasarkan sebagai skor resmi/akurat tanpa validasi yang memadai.

### 5. Sistem produksi konten berskala

Pisahkan konten dari UI dan logika grading. Usulan hierarchy: jalur/versi ujian → tahap → unit → pelajaran → aktivitas/item.

Setiap item perlu identitas stabil, kompetensi, prasyarat, tingkat kesulitan yang dapat dievaluasi, kunci/varian jawaban atau rubric, alasan jawaban, konteks/media, provenance/izin, dan versi publikasi.

Pipeline yang diusulkan: blueprint → penulisan → review pedagogis/ujian → validasi otomatis → pemeriksaan media/aksesibilitas → publikasi berversi → pengamatan hasil belajar → revisi.

Jika AI digunakan untuk membantu penulisan, outputnya tetap draft sampai melewati review; bukan generate massal lalu langsung dipublikasikan. Hindari bank berulang, distractor ambigu, kunci salah, media hilang dan kesulitan yang melonjak tanpa prasyarat.

## Keputusan yang perlu dikunci sebelum PRD implementasi baru

- Pilihan varian sudah dikunci pada `curriculum/SCOPE-DECISIONS.md`. Detail kebijakan format/delivery dan rubric tetap diverifikasi dari sumber resmi sebelum implementasi; jangan menanyakan ulang pilihan yang sudah dijawab.
- Pengguna pertama, bahasa pengantar, kemampuan awal, kebutuhan aksesibilitas dan sasaran belajar.
- Bentuk penilaian serta batas klaim feedback, estimasi skor dan kesiapan ujian.
- Sumber/provenance konten dan media; materi original atau berizin.
- Paket konten pertama yang benar-benar lengkap beserta standar QA. Produksi bisa bertahap, tetapi blueprint produk tetap mencakup empat jalur dan perjalanan panjang.

## Urutan pekerjaan yang direkomendasikan

1. Tetapkan keputusan di atas dan teliti blueprint resmi ujian.
2. Tulis curriculum map mendalam, contoh perjalanan learner dan paket pelajaran representatif yang lengkap sebelum menetapkan volume.
3. Turunkan kebutuhan curriculum menjadi PRD dan arsitektur content/learning engine. Bedakan apa yang bisa dipakai dari v1 dan apa yang belum ada.
4. Setujui scope/acceptance perubahan nontrivial, lalu implementasikan satu irisan vertikal yang bisa dimainkan dan dinilai kualitas belajarnya.
5. Perluas produksi materi melalui pipeline yang sama; jangan mengorbankan cakupan tujuan akhir atau kualitas demi angka soal.

Dokumen ini mencatat arah produk dan rekomendasi, bukan klaim bahwa kurikulum ujian, media, adaptive learning atau penilaian respons terbuka telah tersedia.

## Artefak desain lanjutan

- [Blueprint format resmi](./curriculum/EXAM-BLUEPRINT.md): fakta sumber primer, perbedaan varian, batas versi, dan implikasi desain.
- [Draft kurikulum](./curriculum/CURRICULUM-DRAFT.md): peta kompetensi, progression, contoh unit original untuk keempat jalur dan quality gate konten.
- [Registry draft](./curriculum/curriculum-blueprint.draft.json): dependensi kompetensi dan activity families; validasi struktural di `research/exam-blueprint/draft-validation.json`.

Artefak tersebut belum merupakan seluruh materi atau course yang sudah dipublikasikan. Keputusan varian ITP, TOEIC dan IELTS sudah dicatat; pekerjaan berikutnya adalah perincian kurikulum dan kontrak engine untuk scope tersebut.
