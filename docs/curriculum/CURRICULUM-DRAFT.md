# Kurikulum Luma — rancangan awal untuk empat jalur ujian

**Status:** design draft, belum seluruh kurikulum, belum course yang dipublikasikan. Tujuan produk dikonfirmasi Ren; pilihan varian sudah dikonfirmasi dalam `SCOPE-DECISIONS.md`, sedangkan kontrak implementasi berikutnya belum dirinci. Semua struktur unit, contoh soal dan mekanik belajar di sini adalah rancangan original Luma, bukan materi resmi ETS atau IELTS.

Pendamping: `EXAM-BLUEPRINT.md` memisahkan fakta format resmi dari rekomendasi; `curriculum-blueprint.draft.json` menyimpan registry kompetensi, prasyarat, kandidat profil dan kebutuhan interaksi yang dapat divalidasi secara mekanis.

## 1. Yang dijual: perubahan kemampuan, bukan halaman materi

Pengguna perlu bisa mengatakan: “Dulu gue salah karena tertipu kata terdekat; sekarang gue bisa menemukan subject sebenarnya,” atau “Dulu gue mengira tidak disebut berarti salah; sekarang gue bisa membedakan contradicted dari not given.” Pencapaian itu lebih penting daripada sekadar lesson selesai.

Tujuan pengalaman: belajar terasa ringan untuk dimulai, cukup menantang untuk membuat penasaran, dan punya arah yang jelas menuju tugas ujian. Jalan panjang terdiri dari banyak perubahan kemampuan kecil, bukan menambah halaman filler atau mengulang pertanyaan identik.

Ukuran keberhasilan yang diusulkan:
- Penguasaan pada stimulus baru, bukan hafalan jawaban lama.
- Retensi setelah jeda dan kemampuan memperbaiki miskonsepsi yang sama.
- Transfer dari micro-drill ke tugas utuh yang dibutuhkan jalur ujian.
- Pengguna memahami alasan kesalahan dan tahu langkah berikutnya.
- Kebiasaan belajar yang berkelanjutan; streak/XP menjadi indikator pendukung, bukan klaim kesiapan ujian.

Belum ada target peningkatan skor, durasi kursus, jumlah akhir soal atau konversi XP yang tervalidasi. Jangan menjanjikan skor berdasarkan rancangan ini.

## 2. Struktur perjalanan yang bisa tumbuh panjang

Hierarchy yang diusulkan:

**Jalur + varian + versi ujian → tahap perkembangan → unit kompetensi → rangkaian lesson → aktivitas dan stimulus → review/asesmen.**

Satu kompetensi bukan satu lesson. Kompetensi berkembang melalui konteks baru, distractor baru, tuntutan informasi yang lebih padat, bantuan yang dikurangi, dan akhirnya batas waktu yang relevan. Ulang dengan tujuan yang berbeda, bukan duplikasi kosmetik.

### Tahap orientasi

Pengguna memilih tujuan ujian; diberi beberapa tantangan representatif tanpa dihukum karena belum tahu. Hasil mengarahkan kebutuhan fondasi, bukan mengumumkan skor resmi. Catat ketidakpastian bila sampel terlalu kecil. Rancangan placement rinci perlu gate tersendiri sebelum dapat melewati unit secara otomatis.

### Tahap fondasi

Bangun vocabulary in context, inti kalimat, hubungan makna, decoding audio, dan kebiasaan memeriksa instruksi. Bahasa pengantar Indonesia dipakai sebagai default rancangan lanjutan dari prototipe, bukan alasan semua aktivitas menjadi menerjemahkan kalimat.

### Tahap pembangunan skill

Pertajam satu kemampuan: inference, referent, speaker intention, correction, coherence, atau pengembangan jawaban. Mulai dari perbedaan yang kontras, lalu distraktor yang lebih realistis. Pengguna belajar mengapa opsi salah tampak menarik.

### Tahap workshop tugas

Subskill ditempatkan dalam task family yang relevan dengan varian ujian. Bukan semua unit diberikan kepada semua pengguna. Contohnya, jalur Academic Writing dan General Training Writing perlu cabang karena task pertama berbeda.[25][14]

### Tahap performa

Latihan menjadi lebih panjang, menggabungkan skill, dan memakai kebijakan bantuan/timing yang ditetapkan untuk mode tersebut. Stimulus tidak dipotong sehingga kemampuan yang hendak dilatih hilang. Simulasi tidak mengiklankan kesetaraan psikometrik dengan ujian asli.

### Tahap retensi dan readiness

Review berselang, stimulus belum pernah dilihat, dan kembali ke kelemahan spesifik. Menamatkan path tidak otomatis berarti siap untuk setiap target skor. Laporan membedakan apa yang sudah diamati, belum diamati, dan belum dinilai.

## 3. Peta kompetensi awal

Kode ini adalah peta kerja awal. Setiap baris perlu dipecah menjadi unit dan lesson lebih rinci berdasarkan varian yang telah disepakati; ini bukan taksonomi lengkap seluruh kemampuan bahasa.

### Lexicogrammar

- **LEX-01 — Makna dalam konteks.** Bedakan sense kata, collocation dan parafrasa. Bukti: pilihan makna cocok dengan kalimat dan tujuan teks, bukan sekadar sinonim yang dikenal. Kesalahan utama: tertipu kata yang mirip atau menerjemahkan tanpa membaca konteks.
- **LEX-02 — Inti kalimat.** Kenali head subject, finite verb, object/complement dan modifier. Bukti: mampu menjelaskan subject–verb relationship ketika kata terdekat justru distractor. Awal: satu modifier; perkembangan: beberapa frasa/klausa penyela.
- **LEX-03 — Relasi gramatikal.** Tense/aspect, agreement, clause relationships dan bentuk kata dipelajari melalui makna serta fungsi. Bukti: memperbaiki kesalahan dan mempertahankan pesan; bukan hanya menamai rumus. Prasyarat: LEX-02.
- **LEX-04 — Parafrasa dan kohesi.** Reference words, logical connectors, sebab-akibat, kontras dan reformulation. Bukti: memilih kalimat yang mempertahankan hubungan ide. Prasyarat: LEX-01 dan LEX-02.

### Reading

- **READ-01 — Informasi dan bukti.** Menemukan apa yang benar-benar tertulis. Bukti: learner menunjuk rentang teks pendukung. Kesalahan: memilih fakta yang masuk akal dari pengetahuan umum tetapi tidak ada dalam stimulus.
- **READ-02 — Inferensi dan ketidakpastian.** Membedakan kesimpulan yang didukung, kontradiksi dan informasi yang belum tersedia. Bukti: menjelaskan mengapa “mungkin benar” belum tentu jawaban yang didukung.
- **READ-03 — Tujuan dan sikap.** Fungsi paragraf, organization, audience, attitude dan peran contoh. Bukti: menjelaskan apa yang dilakukan penulis, bukan hanya mengutip topiknya.
- **READ-04 — Integrasi informasi.** Membaca dua dokumen atau teks bersama visual untuk mengambil keputusan. Bukti: menggunakan seluruh sumber yang diperlukan dan memperhatikan syarat/waktu perubahan. Set latihan tidak boleh dapat dijawab dari satu dokumen jika tujuan unitnya integrasi.

### Listening

- **LIST-01 — Segmentasi bunyi.** Mengenali frasa, word boundaries dan kata yang mudah tertukar. Bukti: respons benar dari audio tanpa transkrip. Transkrip adalah bantuan setelah percobaan atau saat mode aksesibilitas yang jelas, bukan pengganti listening diam-diam.
- **LIST-02 — Detail dan koreksi.** Nama, angka, waktu, urutan dan perubahan keputusan. Bukti: mengambil informasi final setelah self-correction pembicara. Kesalahan: mengunci jawaban pada angka pertama yang didengar.
- **LIST-03 — Maksud dan pragmatik.** Saran, permintaan tidak langsung, ketidaksetujuan dan respons yang sesuai. Bukti: memilih respons berdasarkan maksud, bukan mengulang kata yang sama dengan rekaman.
- **LIST-04 — Struktur penjelasan.** Main point, alasan, contoh, perbandingan dan signposting. Bukti: outline yang merepresentasikan hubungan ide dalam rekaman baru, bukan transkrip seluruh kata.

### Writing

- **WRITE-01 — Kalimat kontekstual.** Lengkap, gramatikal dan memenuhi tujuan respons. Kalimat yang benar secara bentuk tetapi tidak menjawab situasi tidak dianggap menguasai tujuan komunikasi.
- **WRITE-02 — Pesan fungsional.** Email/surat, register, kelengkapan permintaan dan kejelasan tindakan. Bukti: seluruh tujuan prompt terjawab dengan tone yang sesuai. Jangan menyamakan model answer dengan satu-satunya jawaban benar.
- **WRITE-03 — Pengembangan argumen.** Posisi, dukungan, contoh, koherensi dan relevansi. Bukti: hubungan alasan dengan posisi dapat diikuti pembaca; panjang tulisan saja tidak menjadi kualitas.
- **WRITE-04 — Pelaporan visual.** Overview, perbandingan, pemilihan informasi dan ketepatan angka/tren. Bukti: laporan akurat tanpa mengarang penyebab yang tidak diberikan. Kompetensi ini bukan otomatis requirement semua jalur.

### Speaking

- **SPEAK-01 — Keterpahaman ujaran.** Intelligibility, chunking dan reproduksi pesan. Bukti membutuhkan audio sungguhan; transkrip saja tidak membuktikan pronunciation atau delivery. Accent difference tidak otomatis dianggap kesalahan.
- **SPEAK-02 — Deskripsi terorganisasi.** Memilih detail relevan, mengurutkan informasi dan mempertahankan kelancaran. Bukti: deskripsi dapat diikuti dan tidak mengarang objek/detail yang tidak terlihat.
- **SPEAK-03 — Respons berbasis informasi.** Menjawab pertanyaan menggunakan jadwal, instruksi atau informasi yang tersedia. Bukti: tepat pada isi sekaligus lengkap menjawab pertanyaan.
- **SPEAK-04 — Pengembangan dan diskusi.** Jawaban, alasan, contoh dan follow-up yang baru. Bukti: pengguna mampu merespons pertanyaan lanjutan, bukan hanya membacakan paragraf yang dihafal.

### Kompetensi menghadapi tugas ujian

- **EXAM-01 — Instruksi respons.** Jumlah pilihan, word limits, format dan tindakan yang diminta. Ini skill eksplisit, bukan jebakan UI.
- **EXAM-02 — Pacing.** Mengalokasikan perhatian dan waktu sesuai mode. Latihan awal boleh tanpa timer; pembatasan diperkenalkan setelah kemampuan dasar agar kecepatan tidak menutupi miskonsepsi.
- **EXAM-03 — Diagnosis kesalahan.** Bedakan masalah konsep, bukti, decoding audio, kelengkapan respons dan instruksi. Rekomendasi review mengikuti akar masalah, bukan selalu mengulang seluruh unit.
- **EXAM-04 — Transfer.** Menerapkan skill pada stimulus baru dan delayed review. Soal yang sama dijawab benar setelah penjelasan belum cukup untuk menetapkan mastery.

## 4. Bagaimana empat jalur menjadi berbeda

### ITP

Fokus awal yang diusulkan: lexicogrammar, reading evidence/inference dan listening. Cabang Level 1/2 mempertahankan identitas, tingkat tuntutan dan cakupan yang sesuai, karena keduanya bukan paket identik.[27]

Urutan unit yang dapat dipecah lebih jauh: subject–verb skeleton → phrases versus clauses → agreement traps → parallel meaning → word forms → reference/cohesion → vocabulary in passage → detail versus inference → conversational intent → extended comprehension → mixed section performance. Daftar ini rekomendasi pedagogis, bukan daftar section resmi baru.

Tidak otomatis menambahkan essay ke ITP dasar; Writing production dan Speaking hanya dipetakan jika memang diperlukan varian/paket belajar yang disepakati. Speaking digital resmi termasuk scope pilihan Ren dan dipetakan sebagai jalur tersendiri.[27]

### iBT

Gunakan task families pada format saat ini. Fondasi tata bahasa dan vocabulary bertemu konteks campus/daily/academic, kemudian berkembang ke respons tertulis dan lisan yang sesuai tugas; tidak memakai susunan legacy sebagai template diam-diam.[26]

Rangkaian yang diusulkan: recover meaning from context → campus notices → academic argument/signposting → appropriate responses → conversations and announcements → academic talk structure → contextual sentence building → purposeful email → academic discussion → intelligible spoken response → developed interview answer → mixed readiness.

### TOEIC

Konteks workplace menjadi dunia cerita yang konsisten: peserta baru di tim, perubahan jadwal, customer requests, lokasi, dokumen dan keputusan. Bukan semua tugas dirubah menjadi dialog santai; task families tetap mengikuti varian yang dipilih.[9][11]

LR berkembang dari photo/detail discrimination dan practical responses menuju conversations/talks, sentence/text completion dan document comprehension. Jalur SW mendapat rangkaian production sendiri, bukan sekadar mengaktifkan mikrofon pada MCQ.

### IELTS

Shared listening/speaking dapat memakai fondasi bersama. Reading dan Writing bercabang Academic/General, mengikuti perbedaan resmi yang terdokumentasi.[16]

Rangkaian yang diusulkan: evidence versus plausibility → contradiction versus missing information → headings/function → completion constraints → map/diagram relations → extended comprehension → guided speaking development → unprepared follow-up. Writing cabang Academic mencakup pelaporan visual; General mencakup surat; keduanya memerlukan pengembangan respons panjang sesuai tugas.[25][14]

## 5. Bentuk sebuah unit, bukan hanya daftar soal

Template unit yang diusulkan:

1. **Hook:** situasi kecil dan percobaan awal. Pengguna mengalami masalah sebelum membaca penjelasan.
2. **Reveal:** feedback memperlihatkan bukti dan menjelaskan distractor yang dipilih, bukan hanya merah/hijau.
3. **Guided moves:** bantuan bertahap—highlight clue, pilih alasan, kemudian jawab tanpa bantuan.
4. **Variation:** ubah konteks dan struktur sehingga strategi benar harus digunakan lagi. Tidak hanya menukar nama/angka.
5. **Transfer:** stimulus baru, bantuan dikurangi, aturan tugas mulai diterapkan.
6. **Checkpoint:** ringkas perubahan kemampuan, kesalahan yang belum selesai dan rekomendasi selanjutnya.
7. **Return:** review setelah jeda; item baru, bukan replay answer key.

Tujuh komponen ini tidak harus dipadatkan menjadi satu sesi. Sebuah unit dapat membentang beberapa lesson dengan review di sela perjalanan. Durasi dan jumlah aktivitas belum ditetapkan sebagai kontrak.

## 6. Contoh unit original yang benar-benar dapat dibahas

Contoh berikut sengaja mencakup empat jalur, tetapi **belum dipublikasikan dan belum mendapat review pedagogis independen**. Ini desain lesson, bukan klaim bank soal final. Tidak ada media audio/gambar yang diklaim sudah dibuat.

### ITP-DEMO-01 — Jebakan kata paling dekat

**Tujuan:** learner memilih agreement berdasarkan head subject, bukan noun terdekat. Target LEX-02, LEX-03 dan EXAM-03. Konteks: membantu petugas memeriksa instruksi pendaftaran.

**Hook:** “The keys to the cabinet ___ on the desk.” Opsi: is / are / was / being. Jawaban: **are**. Feedback: inti subject adalah *keys*; *to the cabinet* menerangkan keys. Kata cabinet bukan penentu agreement.

**Reveal:** tampilkan versi yang bisa diklik: `The keys [to the cabinet] | are | on the desk.` Minta pengguna memilih subject inti sebelum memunculkan istilah grammar. Jika memilih cabinet, jelaskan fungsi frasa; jangan hanya menyuruh menghafal plural.

**Variasi kontras:** “The list of required documents ___ on the portal.” Opsi: are / is / be / being. Jawaban: **is**. Munculkan penjelasan bahwa *documents* plural tetapi merupakan bagian modifier dari *list*.

**Mengurangi bantuan:** “Each of the applicants ___ a confirmation email.” Opsi: receive / receives / receiving / to receive. Jawaban: **receives**. Jelaskan bahwa bentuk subject inti perlu diperhatikan; jangan berikan rule palsu “selalu pilih noun pertama” sebagai solusi universal.

**Transfer:** “The results of the survey ___ available online.” Opsi: are / is / be / being. Jawaban: **are**. Pengguna juga memilih bukti bahwa *results* menjadi head subject. Pada review berikutnya, gunakan konteks dan bentuk kalimat baru, bukan sekadar survey diganti study.

**Checkpoint:** “Kamu sudah memisahkan inti subject dari modifier.” Selesai satu latihan tidak langsung menyatakan mastery; perlu success pada variasi baru dan review tertunda.

### IBT-DEMO-01 — Misi kartu mahasiswa

**Tujuan:** membaca instruksi praktis, membangun kalimat respons dan memenuhi tujuan email. Target READ-01, WRITE-01, WRITE-02 dan EXAM-01. Ini rangkaian pembelajaran original yang terinspirasi kebutuhan task families saat ini, bukan mock resmi.[26]

**Stimulus original:** “Student cards can be collected at the North Desk from Monday to Thursday, 10 a.m.–2 p.m. Bring a photo ID. Requests for a different collection time must be sent by email before Thursday noon.”

**Hook:** pengguna memilih rencana yang sesuai: datang Jumat pukul 11 tanpa ID / datang Kamis pukul 10.30 dengan photo ID / datang Senin pukul 3 sore / mengirim permintaan perubahan Jumat. Jawaban: **Kamis 10.30 dengan photo ID**. Feedback menandai bukti hari, jam dan dokumen, bukan menganggap satu detail sudah cukup.

**Kalimat kontekstual:** mulai dengan `I`, susun `I / can / collect / my / card / on / Thursday.` Model jawaban: **I can collect my card on Thursday.** Kebijakan penerimaan varian perlu ditetapkan oleh editor; contoh ini belum menjadi auto-grader final.

**Misi email:** “You have classes during the collection hours. Write to student services: explain the conflict, request another collection time, and ask whether someone else can collect the card.”

**Model respons untuk pembahasan, bukan satu-satunya jawaban:** “Dear Student Services, I have classes during the collection hours this week. Could I collect my card at another time? If that is not possible, may a friend collect it on my behalf, and what identification would they need? Thank you for your help.”

**Feedback:** periksa apakah konflik dijelaskan, alternatif diminta, dan pertanyaan pengambilan oleh orang lain disampaikan. Setelah kelengkapan, bahas kejelasan dan tone. Jangan memberi skor resmi dari kemiripan teks atau panjang jawaban.

**Transfer:** situasi baru berupa appointment di campus clinic dengan ketentuan berbeda. Pengguna harus membaca ketentuan baru, bukan menghafal template student card.

### TOEIC-DEMO-01 — Rapat pindah, jangan salah ruangan

**Tujuan:** keputusan baru memerlukan gabungan email dan notice. Target READ-01, READ-02 dan READ-04. Konteks: membantu rekan menyiapkan briefing.

**Email original:** “Our twelve-person briefing was booked for Room A at 10:00 on Friday. We must start at 9:00 instead. Please follow the room-allocation notice for the new time.”

**Notice original:** “Friday, 9:00: Room A is unavailable. Room B seats up to 10 people. Room C seats up to 16 people and is available. Teams must book a room that seats all participants.”

**Hook:** “Which room and time should the team book now?” Opsi: Room A at 10:00 / Room B at 9:00 / Room C at 9:00 / Room A at 9:00. Jawaban: **Room C at 9:00**.

**Reveal:** tampilkan bukti lintas dokumen: email menetapkan jumlah peserta dan waktu baru; notice menetapkan ketersediaan serta kapasitas. Mengambil satu informasi dari satu dokumen saja belum cukup.

**Distractor feedback:** A pada jam lama mengabaikan perubahan; B pada jam baru tidak memenuhi seluruh peserta; A pada jam baru tidak tersedia. Ini alasan substantif, bukan sekadar letter C benar.

**Transfer:** ubah jenis masalah menjadi dokumen pengiriman dan notice cutoff. Konten serta aturan benar-benar berubah agar learner melatih integrasi syarat, bukan mengingat bahwa Room C selalu benar.

**Checkpoint:** pengguna menjelaskan informasi mana yang hanya ditemukan di email dan mana di notice. Jangan menilai unit integrasi dengan pertanyaan yang seluruh jawabannya tersedia dalam satu stimulus.

### IELTS-DEMO-01 — Detektif bukti perpustakaan

**Tujuan:** membedakan informasi yang didukung, bertentangan dan tidak diberikan. Target READ-01, READ-02 dan EXAM-01. Format True/False/Not Given merupakan salah satu tipe yang dicantumkan dalam sample resmi, tetapi passage berikut original.[25]

**Passage original:** “During a six-week pilot, Harbor Library stayed open until 9 p.m. on Wednesdays and Fridays only. It closed at 6 p.m. on the other weekdays. Visitors could return books through an outside box at any time. The report counted evening visits but did not measure visitor preferences.”

**Pernyataan 1:** “The library stayed open until 9 p.m. every weekday.” Jawaban: **False**. Bukti secara eksplisit membatasi late opening dan menjelaskan jam tutup hari lainnya.

**Pernyataan 2:** “Books could be returned when the library building was closed.” Jawaban: **True**. Kotak pengembalian luar dapat digunakan kapan saja; bedakan pengembalian buku dari layanan lain yang tidak disebut.

**Pernyataan 3:** “Most visitors wanted the pilot to continue.” Jawaban: **Not Given**. Tidak ada data preferensi yang mendukung maupun membantah mayoritas tersebut. “Tidak tercantum” bukan otomatis “salah”.

**Latihan mengikuti instruksi:** “Use no more than three words: On which days did the library extend its opening hours?” Jawaban contoh: **Wednesdays and Fridays**. Varian yang dapat diterima harus ditentukan per item; jangan menerapkan normalisasi translation prototipe tanpa mempertimbangkan aturan respons.

**Mengurangi bantuan:** pada transfer, hilangkan kalimat eksplisit tentang preferensi yang tidak diukur dan gunakan passage baru. Learner tetap harus mengenali batas bukti, bukan hanya mencari frasa *did not measure*.

**Checkpoint:** learner menjelaskan perbedaan antara kalimat yang dibantah dan yang belum dapat diketahui. Untuk latihan pandangan penulis, gunakan kategori Yes/No/Not Given secara tepat; jangan mempertukarkan label tanpa mengubah tujuan pertanyaan.[25]

## 7. Menjaga perjalanan panjang tetap menyenangkan

Usulan dunia cerita dapat bergantian antara kampus, komunitas, studi dan workplace. Cerita memberi alasan menggunakan bahasa, bukan menghabiskan waktu membaca lore sebelum latihan. Tantangan bisa berbentuk menyelamatkan jadwal, menemukan salah paham, mengoreksi pengumuman, atau memecahkan informasi yang tampak bertentangan.

Variasikan pekerjaan kognitif: memilih bukti, menyusun respons, mendengar detail, menemukan kesalahan, membandingkan alternatif, memberi penjelasan, lalu menghasilkan jawaban. Jangan mengubah semuanya menjadi pilih A/B/C meskipun komponen itu paling mudah dibuat.

Feedback singkat pada keberhasilan yang jelas; penjelasan lebih dalam tersedia ketika salah atau diminta. Hindari animasi wajib yang menghalangi pengguna yang ingin melanjutkan. Beri opsi replay, reduced motion dan navigasi keyboard.

Usulan evaluasi aturan hati: gunakan batas tanpa menghukum proses mencoba di practice, dan jangan menghentikan pengguna di tengah respons panjang karena satu kesalahan kecil. Ini keputusan desain yang masih perlu persetujuan, bukan perubahan aturan v1 yang sudah dieksekusi.

## 8. Mastery, review dan pengukuran yang jujur

Pisahkan identitas item yang sama, stimulus group dan competency. Pengguna menjawab ulang item setelah melihat penjelasan menghasilkan bukti koreksi, bukan bukti independen bahwa konsep sudah dikuasai.

Model state pembelajaran yang diusulkan: `unseen → introduced → guided → independent → transfer_pending → retained`. Ini bukan skala CEFR atau skor ujian. Threshold dan algoritme scheduling belum dikalibrasi; jangan menempelkan angka mastery presisi yang tidak memiliki dasar.

Review dipilih berdasarkan jenis kesalahan dan bukti terbaru. Jika salah dengar detail, jangan hanya mengulang exercise grammar. Jika respons tulisan tidak memenuhi salah satu tujuan, berikan kesempatan revisi isi sebelum berfokus pada polishing.

Practice boleh memiliki hints/transcript; assessment membutuhkan kebijakan yang jelas. Record apakah jawaban dibantu, pernah terpapar dan dinilai manusia/otomatis. Kurva learning success harus membedakan keduanya.

## 9. Sistem konten yang diperlukan

Setiap item/stimulus perlu: ID stabil, versi, language/register, tujuan, prasyarat, task family, prompt, media, aturan respons, key/accepted variants atau rubric, penjelasan jawaban, alasan distractor, serta provenance/izin. Item yang berbagi bacaan/audio harus menyimpan group identity.

Siklus editorial: blueprint → authoring → review konsep/ujian → verifikasi jawaban dan distractor → media/accessibility check → publish version → observasi kesulitan → revisi tanpa merusak histori learner.

Kualitas konten bukan hanya JSON valid. Gate semantik harus mendeteksi ambiguous key, informasi yang kurang, jawaban yang kebetulan benar karena pengetahuan luar, kunci yang tidak didukung audio/passage, dan latihan yang tidak menguji tujuan unit.

Dedup mempertimbangkan konteks/passage/audio serta answer meaning, bukan hanya ID atau huruf opsi. Stimulus bersama untuk beberapa pertanyaan tidak otomatis dianggap duplikasi buruk. Asset filenames berbeda juga bukan bukti gambar berbeda.

Jika audio/image diperlukan tetapi belum tersedia atau tidak dapat dibuka, publication harus ditahan. Jangan menggantikan audio dengan judul file, gambar dengan placeholder, atau penilaian speaking dengan hasil fiktif.

Paket pilot harus memiliki batas revisi dan versioning; penerbitan massal baru mengikuti pipeline yang sudah diperiksa. AI dapat membantu draft, tetapi reviewer tetap memeriksa isi. Status “dihasilkan” tidak sama dengan “siap dipelajari”.

## 10. Delta terhadap prototipe v1

Fondasi yang ada: akun, progress server-side, idempotent answer receipt, feedback dasar, learning path dan tiga interaksi sederhana. Itu berguna, tetapi bukan bukti bahwa model konten saat ini sudah cukup untuk seluruh ujian.

Kebutuhan yang perlu dirancang berdasarkan pilihan varian: multi-course versioning, stimulus groups, playback policy, constrained completion, multiple-select, matching/labelling, contextual token rules, open-writing persistence, microphone/recording, rubric feedback, dan authoring/publish validation.

Jangan memulai dari menambah ribuan entri ke `server/content.js`. Tentukan kontrak konten yang tetap bisa diaudit dan diuji, lalu jalankan satu unit lengkap dari authoring sampai pengalaman learner sebelum memperluas produksi.

## 11. Gate menuju implementasi

- Ikuti varian yang sudah dikonfirmasi: ITP Level 1 + Level 2 + Speaking digital; TOEIC LR + SW; IELTS Academic + General Training. Current iBT tetap default rancangan; legacy tidak ditambahkan tanpa kebutuhan eksplisit.
- Pisahkan requirement yang dikonfirmasi, rekomendasi desain dan detail yang belum divalidasi.
- Pecah kompetensi menjadi unit/lesson rinci sesuai varian; jangan mengklaim peta awal ini sebagai seluruh materi.
- Setujui acceptance engine dan kualitas konten sebelum perubahan nontrivial ke aplikasi.
- Verifikasi unit pilot lewat API dan browser, serta review pedagogis. Validator schema/prasyarat saja tidak membuktikan isi benar atau pembelajaran efektif.

Tujuan keseluruhan **belum selesai**: belum ada curriculum panjang yang sudah ditulis/review/publish, media lengkap, engine seluruh task families, atau penilaian respons terbuka yang tervalidasi. Artefak ini adalah langkah konkret untuk menghindari pembangunan platform besar di atas blueprint ujian yang salah.

## Sources

[9] https://www.ets.org/toeic/about/listening-reading.html — About the TOEIC Listening and Reading Test
[11] https://www.ets.org/toeic/about/speaking-writing.html — About the TOEIC Speaking and Writing Test
[14] https://ielts.org/take-a-test/preparation-resources/sample-test-questions/general-training-test — IELTS General Training sample test questions
[16] https://ielts.org/take-a-test/test-types — IELTS test types: Academic and General Training
[25] https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test — IELTS Academic sample test questions
[26] https://www.ets.org/toefl/test-takers/ibt/about/content.html — ibt-content
[27] https://www.ets.org/toefl/itp/test-content.html — itp-content-www
