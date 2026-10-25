# Unit ITP: struktur bahasa menuju pemahaman bacaan

Status: **original learning preview**, bukan kurikulum lengkap, tingkat kesulitan terkalibrasi atau prediksi skor. Level1 dan Level2 tetap jalur terpisah. Prasyarat masing-masing adalah dua lesson starter yang sudah dipublikasikan; tidak mengganti ID atau mereset progres lama.

## Level2 — Dari rutinitas ke cerita

1. **Kebiasaan dan bentuk dasar:** positive singular, does not + base verb, pertanyaan dengan does, dan koreksi don't untuk subject singular.
2. **Kemarin berarti sudah terjadi:** verb lampau positif, did not + base verb, pertanyaan lampau dan penanda waktu.
3. **Rencana belum kejadian:** will/going to, pertanyaan tentang rencana dan pola base verb setelah modal. Can dijelaskan sebagai kemampuan/izin, bukan selalu penanda masa depan.
4. **Waktu membuat cerita masuk akal:** transfer ke cerita original Nina di kebun. Pisahkan rutinitas, tindakan selesai, alasan tidak menyiram, dan kunjungan yang masih direncanakan.

Panduan memberi contoh sebelum latihan: `Rina works` dibanding `Rina does not work`, serta `They visited` dibanding `They did not visit`. Feedback menjelaskan peran auxiliary, bukan hanya memberi kunci.

## Level1 — Klausa yang saling terhubung

1. **Klausa tambahan bukan kalimat utama:** relative clause, main-clause subject/verb, possessive relative word dan penghilangan modifier tanpa mengganti pesan.
2. **Kalimat lengkap, pasangan tepat:** connector + finite clause versus preposition + noun phrase, kontras, sebab dan akibat.
3. **Pertanyaan di dalam kalimat:** embedded statement order, agreement dalam klausa, penghilangan inversi, dan direct question versus embedded clause.
4. **Kalimat rumit, pesan tetap jelas:** transfer ke passage original tentang katalog arsip. Struktur kalimat membantu menemukan pesan utama, alasan, informasi yang belum diumumkan dan prioritas.

Contoh panduan membedah `The report [that Maya wrote] is accurate` serta membandingkan `Where is the lab?` dengan `Tell me where the lab is`. Istilah dan alasan dijelaskan dalam bahasa Indonesia. Pola grammar memakai ragam tulis standar; bukan klaim bahwa semua ragam bahasa memiliki satu susunan saja.

## Bentuk latihan dan fairness

Setiap unit menambah empat lesson/enam aktivitas per lesson. Masing-masing berisi15 choice,4 constrained text,3 arrange dan2 evidence, berdasarkan data aktual.

- Posisi jawaban choice bervariasi pada empat slot. Pengacakan dilakukan saat penulisan dengan seed ID, bukan berubah-ubah selama attempt.
- Enam aktivitas arrange meminta semua kata dan memberi batas yang penting: posisi time phrase, subject klausa, letak relative clause atau letak `online`. Susunan alternatif yang umum tidak diam-diam ditolak tanpa petunjuk.
- Error detection ditulis sebagai permintaan koreksi yang eksplisit, misalnya mempertahankan `did not` atau mempertahankan subject. Tidak meminta peserta melihat garis bawah yang tidak ditampilkan.
- Text meminta satu kata tertentu untuk disalin. Contoh `shed` secara eksplisit tanpa artikel; `whether` diminta sebagai kata aktual dalam contoh, bukan gap bebas yang juga dapat diisi `if`.
- Final lesson masing-masing memakai **satu passage original enam kalimat**. Setiap evidence menawarkan seluruh kalimat konteks dan feedback memberikan kutipan, bukan internal ID.

Ini aktivitas jembatan: susun kata dan memilih bukti membantu belajar, bukan klaim meniru seluruh antarmuka atau format section ITP. Pemilihan Writing-related competence untuk membangun kalimat tidak menambahkan essay grader atau mengklaim ITP memiliki modul essay di implementasi ini.

## Pemeriksaan dan kompatibilitas

Semua48 item ditinjau oleh implementing agent terhadap konteks, key, distractor, instruksi alternatif dan rationale. Distractor appointment pada Level1 diperjelas agar mengikuti aturan meminta appointment, bukan menggantinya dengan klaim konfirmasi/akses. Perbaikan itu memiliki assertion RED→GREEN; pembenahan kutipan contoh memisahkan kalimat yang dianalisis dari pertanyaan.

Tes juga membandingkan seluruh stimulus/unit/lesson enam pack terpublikasi v1.3 dengan fixture sebelum ekspansi. Uji upgrade membuat progress dan attempt aktif melalui API sungguhan dengan pack lama, membuka database yang sama dengan katalog diperluas, serta membuktikan resume dan unlock tetap milik jalurnya. Tidak membuat progress palsu lewat SQL.

Catatan review lengkap source-bound disimpan di `qa/v5/semantic-review-notes.json` dalam workspace pengembangan, bukan di public assets. Pemeriksaan ini tetap **internal**: tidak ada approval pedagogis independen atau validasi skor. Percobaan reviewer terpisah sebelumnya gagal pada provider; kegagalan itu tidak disamarkan sebagai review berhasil.

## Belum tercakup

Listening audio, Speaking digital, rangkaian ITP lengkap, placement/mastery tervalidasi, simulasi section utuh dan prediksi skor belum disediakan oleh unit ini. Penyelesaian memberi progress/XP dalam game, bukan bukti terukur tentang retensi atau kesiapan ujian.
