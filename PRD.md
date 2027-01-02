# PRD — What Sound Is This

**Status:** Draft terkunci dari wawancara grill-with-docs (Q1–Q16; lanjutan Efek Suara Q17–Q24)
**Sumber kebenaran:** [GLOSSARY.md](./GLOSSARY.md) dan [docs/adr/](./docs/adr/)
**Ruang lingkup:** MVP web app game tebak suara santai + Efek Suara umpan balik

## 1. Ringkasan Produk

**What Sound Is This** adalah game tebak suara santai yang dimainkan sendiri di web app mobile-first. Pemain mendengarkan satu Klip Suara pendek, memilih satu dari empat opsi jawaban, mendapat umpan balik instan berupa visual dan Efek Suara, lalu menyelesaikan 10 Ronde untuk memperoleh Skor. Tidak perlu akun; Skor Terbaik tersimpan di perangkat. ([ADR-0001](./docs/adr/0001-game-tebak-suara-santai.md), [ADR-0008](./docs/adr/0008-tanpa-akun-skor-terbaik-lokal.md), [ADR-0017](./docs/adr/0017-efek-suara-umpan-balik.md))

## 2. Tujuan MVP

- Menyediakan permainan tebak suara yang bisa langsung dimulai dari link tanpa daftar/login.
- Memberi sesi pendek yang bisa diprediksi: 10 Ronde per Tantangan, tanpa timer.
- Membuat pemain ingin kembali lewat Skor Terbaik di perangkat dan variasi Klip Suara acak.
- Membuat momen benar/salah, bonus Rentetan, dan akhir Tantangan terasa lewat umpan balik visual dan Efek Suara yang playful.
- Menjaga kualitas dasar: mobile-first, aksesibel, cepat, dan tanpa pelacakan pribadi.

## 3. Pengguna & Peran

| Peran | Deskripsi | Kebutuhan utama |
|-------|-----------|-----------------|
| Pemain | Satu-satunya pengguna aplikasi; main sendiri di HP atau desktop | Mulai cepat, dengar Klip Suara, jawab pilihan ganda, lihat Skor |
| Kurator Konten (internal) | Penanggung jawab koleksi Klip Suara; bekerja lewat repo, bukan UI admin | Menambah/mengganti Klip Suara dan metadata lewat commit |

Tidak ada peran login, admin web, atau moderator unggahan pengguna di MVP.

## 4. Istilah

Definisi lengkap ada di [GLOSSARY.md](./GLOSSARY.md). Ringkasnya:

| Istilah | Arti |
|---------|------|
| **Tantangan** | Satu sesi bermain berisi 10 Ronde |
| **Ronde** | Satu Klip Suara yang harus ditebak |
| **Klip Suara** | Rekaman suara pendek bahan tebakan |
| **Efek Suara** | Bunyi non-verbal pendek penanda benar/salah atau momen akhir |
| **Tebakan** | Pilihan pemain (pilihan ganda) untuk satu Ronde |
| **Pengecoh** | Opsi jawaban salah dari Kategori yang sama |
| **Kategori** | Pengelompokan sumber suara: hewan, alat, alam, kendaraan |
| **Rentetan** | Tebakan benar berturut-turut; reset saat salah |
| **Skor** | Poin dari Tebakan benar + bonus Rentetan |
| **Skor Terbaik** | Skor tertinggi di perangkat tersebut |

## 5. Ruang Lingkup

### Termasuk di MVP

- Web app mobile-first yang bisa dibuka dari link dan di-*Add to Home Screen* (PWA-lite). ([ADR-0002](./docs/adr/0002-web-app-mobile-first.md))
- Mode solo. ([ADR-0003](./docs/adr/0003-mode-bermain-solo.md))
- 30–50 Klip Suara bebas lisensi yang dikurasi manual, dibundel di repo, dalam 4 Kategori: hewan, alat, alam, kendaraan. ([ADR-0005](./docs/adr/0005-klip-suara-kurasi-manual.md))
- Tantangan 10 Ronde tetap, tanpa timer, satu Tebakan per Ronde. ([ADR-0006](./docs/adr/0006-tantangan-10-ronde-tanpa-timer.md))
- Tebakan pilihan ganda 4 opsi: 1 benar + 3 Pengecoh dari Kategori yang sama. ([ADR-0004](./docs/adr/0004-tebakan-pilihan-ganda.md))
- Pemilihan 10 Klip Suara berbeda secara acak dari semua Kategori. ([ADR-0013](./docs/adr/0013-tantangan-acak-campur-semua-kategori.md))
- Skor 1 poin per Tebakan benar + 1 bonus setiap Rentetan mencapai 3; umpan balik instan. ([ADR-0007](./docs/adr/0007-skor-dengan-bonus-rentetan.md))
- Autoplay Klip Suara dengan putar ulang bebas. ([ADR-0012](./docs/adr/0012-autoplay-putar-ulang-bebas.md))
- Efek Suara non-verbal untuk umpan balik benar/salah dan bonus Rentetan, serta bunyi penutup dan aksen perayaan di layar Hasil. ([ADR-0017](./docs/adr/0017-efek-suara-umpan-balik.md)–[ADR-0024](./docs/adr/0024-volume-dan-durasi-efek-suara.md))
- Tanpa akun; Skor Terbaik disimpan di localStorage. ([ADR-0008](./docs/adr/0008-tanpa-akun-skor-terbaik-lokal.md))
- UI bilingual Indonesia–Inggris dengan toggle. ([ADR-0011](./docs/adr/0011-ui-bilingual-id-en.md))
- Tampilan playful & colorful. ([ADR-0014](./docs/adr/0014-visual-playful-colorful.md))
- Analytics agregat tanpa cookie via Cloudflare Web Analytics. ([ADR-0015](./docs/adr/0015-analytics-cloudflare-tanpa-cookie.md))
- Baseline non-fungsional & tooling. ([ADR-0016](./docs/adr/0016-constraint-nonfungsional-baseline.md))

### Tidak termasuk di MVP

- Identifikasi suara dari rekaman/unggahan pengguna.
- Aplikasi mobile native (Play Store / App Store).
- Hot-seat (satu perangkat bergantian) dan multiplayer online.
- Akun, login, sinkronisasi lintas perangkat, leaderboard global.
- Unggahan Klip Suara oleh pengguna dan impor katalog dari API pihak ketiga.
- Layar pemilihan Kategori atau mode terpisah per Kategori.
- Timer per Ronde, mode endless, sistem nyawa.
- Bahasa selain Indonesia dan Inggris.
- Analytics produk per pemain, cookie, atau data pribadi.
- Audit aksesibilitas otomatis, E2E semua layar, dan target Lighthouse ≥ 95.

## 6. Alur Utama

### 6.1 Layar Awal

- Menampilkan nama game, tombol mulai Tantangan, **Skor Terbaik** di perangkat (jika ada), dan toggle bahasa.
- Pemain bisa langsung memulai tanpa login atau data pribadi.

### 6.2 Tantangan (10 Ronde)

Untuk setiap Ronde:

1. Sistem menampilkan Ronde berisi satu Klip Suara dan 4 opsi Tebakan dalam bahasa aktif.
2. Klip Suara diputar otomatis. Jika browser memblokir autoplay, tampil tombol **Putar**.
3. Pemain dapat memutar ulang Klip Suara tanpa batas.
4. Pemain memilih satu Tebakan.
5. Sistem langsung menampilkan umpan balik benar/salah beserta jawaban yang benar, memutar Efek Suara yang sesuai (ditambah aksen bonus bila Rentetan mencapai 3/6/9), dan memperbarui Skor serta Rentetan.
6. Pemain melanjutkan ke Ronde berikutnya hingga Ronde ke-10.

### 6.3 Hasil Tantangan

- Menampilkan Skor akhir Tantangan.
- Saat layar Hasil tampil, sistem memutar Efek Suara penutup singkat; bila Skor Terbaik baru, ditambah aksen perayaan khusus. ([ADR-0021](./docs/adr/0021-efek-suara-di-layar-hasil.md), [ADR-0022](./docs/adr/0022-pemicu-suara-layar-hasil.md))
- Jika Skor akhir lebih tinggi dari Skor Terbaik tersimpan, perbarui Skor Terbaik di perangkat.
- Pemain dapat memulai Tantangan baru.

## 7. Aturan Permainan & Penilaian

### 7.1 Komposisi Tantangan

- Setiap Tantangan berisi **10 Ronde** dengan Klip Suara yang berbeda (tidak ada duplikat dalam satu Tantangan).
- Klip Suara dipilih acak dari seluruh Koleksi lintas Kategori, lalu urutannya diacak.
- Setiap Ronde menampilkan **4 opsi**: 1 jawaban benar + 3 Pengecoh yang diambil dari jawaban lain di **Kategori yang sama**.
- Seluruh label Kategori dan opsi mengikuti bahasa aktif.

### 7.2 Skor dan Rentetan

| Kejadian | Efek |
|----------|------|
| Tebakan benar | +1 poin; Rentetan +1 |
| Rentetan mencapai 3 (Ronde ke-3, 6, 9 bila tidak ada salah) | +1 poin bonus |
| Tebakan salah | 0 poin; Rentetan reset ke 0; jawaban benar tetap ditampilkan |
| Ronde ke-10 selesai | Skor akhir dihitung; Skor maksimum **13** |

Contoh: 10 Tebakan benar berturut-turut = 10 poin + 3 bonus = **13**. Jika salah di Ronde 4, Rentetan mulai lagi dari 0 sehingga bonus berikutnya hanya bisa didapat pada Rentetan 3 setelahnya.

### 7.3 Efek Suara

- **Tebakan benar**: memutar bunyi benar; bila sekaligus memicu bonus Rentetan (Rentetan 3/6/9), ditambah aksen bonus singkat. ([ADR-0017](./docs/adr/0017-efek-suara-umpan-balik.md), [ADR-0019](./docs/adr/0019-aksen-suara-bonus-rentetan.md))
- **Tebakan salah**: memutar bunyi salah yang lembut.
- **Layar Hasil**: setiap kali tampil, memutar bunyi penutup singkat; bila Skor Terbaik baru, ditambah aksen perayaan khusus. ([ADR-0021](./docs/adr/0021-efek-suara-di-layar-hasil.md), [ADR-0022](./docs/adr/0022-pemicu-suara-layar-hasil.md))
- **Layar Beranda**: tanpa Efek Suara tambahan.
- **Kontrol**: tidak ada tombol bisu; Efek Suara selalu aktif dan mengikuti volume/senyap perangkat. ([ADR-0020](./docs/adr/0020-tanpa-kontrol-bisu-efek-suara.md))
- **Volume & durasi**: volume tetap sedang (sekitar 0,6–0,7), tidak lebih keras dari Klip Suara, durasi singkat. ([ADR-0024](./docs/adr/0024-volume-dan-durasi-efek-suara.md))
- **Reduced motion**: Efek Suara tetap diputar saat `prefers-reduced-motion` aktif; hanya animasi yang dikurangi. ([ADR-0023](./docs/adr/0023-efek-suara-tetap-aktif-saat-reduced-motion.md))
- **Kegagalan audio**: bila pemutaran gagal atau tidak didukung, kegagalan diabaikan diam-diam; umpan balik visual tetap tampil dan permainan tidak terhambat.

## 8. Konten & Model Data

### 8.1 Koleksi Klip Suara

- Jumlah: **30–50 Klip Suara** pada MVP.
- Lisensi: bebas lisensi (CC0/public domain), sumber dan lisensi dicatat per Klip Suara.
- Kategori: **hewan, alat, alam, kendaraan**.
- Setiap Klip Suara punya metadata: `id`, `categoryId`, label jawaban `id` dan `en`, file audio, sumber, dan lisensi.
- Setiap Kategori punya label `id` dan `en`, serta cukup jawaban berbeda sehingga selalu tersedia 3 Pengecoh untuk setiap Ronde.
- Penambahan/perubahan Klip Suara dilakukan manual lewat repo dan review, tanpa UI admin.

### 8.2 Entitas Inti

| Entitas | Atribut kunci | Catatan |
|---------|---------------|---------|
| `Category` | `id`, `name.id`, `name.en` | 4 Kategori di MVP |
| `Clip` | `id`, `categoryId`, `answer.id`, `answer.en`, `audioFile`, `source`, `license` | ≥ 4 clip per Kategori agar Pengecoh tersedia |
| `Round` | `clip`, `options[4]`, `correctOptionId` | `options` dibentuk saat Tantangan dibuat |
| `Challenge` | `rounds[10]`, `score`, `streak`, `currentRoundIndex`, `status` | Hidup di memori selama sesi |
| `BestScore` | `score` (integer 0–13) | Disimpan di localStorage perangkat |
| `LocalePreference` | `locale`: `id` \| `en` | Default `id`; disimpan di perangkat |

### 8.3 Aset Efek Suara

- Berkas audio pendek dibundel di repo, dibuat sendiri dan bebas lisensi, masing-masing sekitar ≤ 15 KB; tanpa sintesis Web Audio di browser. ([ADR-0018](./docs/adr/0018-aset-efek-suara-dibundel.md))
- Bunyi yang dibutuhkan: benar, salah, aksen bonus Rentetan, bunyi penutup layar Hasil, dan aksen perayaan Skor Terbaik baru (boleh memakai ulang aksen bonus).
- Diputar lewat elemen audio seperti Klip Suara; tidak ada data atau preferensi baru yang disimpan di perangkat.

## 9. Kebutuhan Fungsional

| ID | Kebutuhan | Kriteria terima |
|----|-----------|-----------------|
| FR-01 | Mulai tanpa akun | Pemain dapat memulai Tantangan dari layar awal tanpa login; tidak ada formulir data pribadi |
| FR-02 | Pemilihan Ronde | Satu Tantangan berisi tepat 10 Klip Suara berbeda; dipilih acak dari seluruh koleksi tanpa memperhatikan Kategori; urutan acak |
| FR-03 | Pilihan ganda | Tiap Ronde menampilkan tepat 4 opsi: 1 benar + 3 Pengecoh dari Kategori yang sama dalam bahasa aktif |
| FR-04 | Pemutaran audio | Klip Suara otomatis diputar saat Ronde tampil; tombol putar ulang selalu tersedia; jika autoplay diblokir, tombol Putar tampil sebagai fallback |
| FR-05 | Umpan balik instan | Setelah Tebakan dipilih, sistem langsung menandai benar/salah, menampilkan jawaban benar, dan memutar Efek Suara yang sesuai (ditambah aksen bonus bila bonus Rentetan) |
| FR-06 | Perhitungan Skor | Benar +1 dan Rentetan +1; bonus +1 setiap Rentetan mencapai 3; salah mereset Rentetan; Skor maksimum 13 |
| FR-07 | Hasil akhir | Setelah Ronde ke-10, Skor akhir tampil dan Skor Terbaik diperbarui bila lebih tinggi |
| FR-08 | Skor Terbaik lokal | Layar awal menampilkan Skor Terbaik dari localStorage; tetap ada setelah halaman ditutup dan dibuka kembali di browser yang sama |
| FR-09 | Bilingual | Semua teks UI tersedia dalam ID (default) dan EN; toggle mengganti bahasa dan disimpan di perangkat; label Kategori dan opsi ikut berganti |
| FR-10 | Tampilan | Mobile-first, playful & colorful, kartu besar, ikon/emoji suara, tipografi rounded, animasi ringan saat benar/salah |
| FR-11 | Analytics | Cloudflare Web Analytics dimuat untuk pageview agregat tanpa cookie; tidak ada ID pengguna atau event per pemain |
| FR-12 | Efek Suara | Efek Suara non-verbal diputar saat Tebakan benar/salah, bonus Rentetan, dan saat layar Hasil tampil (ditambah aksen perayaan bila Skor Terbaik baru); volume tetap sedang tanpa toggle bisu; tetap diputar saat `prefers-reduced-motion`; kegagalan audio diabaikan diam-diam |

## 10. Privasi & Data

- Tidak ada akun, email, atau data pribadi yang dikumpulkan.
- Data yang disimpan di perangkat hanya: **Skor Terbaik** dan **preferensi bahasa** (localStorage).
- Tidak ada cookie, tidak ada cookie banner, tidak ada pelacakan lintas situs.
- Menghapus data browser atau berganti perangkat akan menghilangkan Skor Terbaik dan preferensi bahasa.

## 11. Kebutuhan Non-Fungsional

| Aspek | Target MVP |
|-------|------------|
| Browser | 2 versi terakhir Chrome, Safari, Firefox, Edge (mobile & desktop) |
| Tata letak | Mobile-first; nyaman disentuh di HP, tetap rapi di desktop |
| Performa | Skor mobile Lighthouse ≥ 90 |
| Aksesibilitas | Kontras teks memadai, fokus keyboard terlihat, atribut ARIA pada kontrol audio/opsi, dukungan `prefers-reduced-motion` (animasi dikurangi, Efek Suara tetap); umpan balik visual tetap ada agar tidak bergantung pada suara saja |
| Audio | Klip Suara terkompresi sekitar ≤ 150 KB per klip; Efek Suara ≤ ~15 KB per bunyi, volume tetap sedang; kegagalan pemutaran tidak memblokir permainan |
| Test | Bun Test untuk logika Skor dan pemilihan Ronde; 1 smoke test Playwright untuk alur Tantangan penuh |
| CI | GitHub Actions menjalankan typecheck, lint, test, dan build |
| Hosting | Cloudflare Pages, aset statis (tanpa server runtime) |

## 12. Integrasi

| Integrasi | Fungsi |
|-----------|--------|
| Cloudflare Pages | Hosting aset statis dan SPA fallback otomatis ke `/index.html` |
| Cloudflare Web Analytics | Pageview dan Core Web Vitals agregat, tanpa cookie |
| Tidak ada | Backend/API, database, auth, payment, atau layanan suara pihak ketiga |

## 13. Peta Keputusan (ADR)

| # | Topik | Keputusan | ADR |
|---|-------|-----------|-----|
| Q1 | Inti produk | Game tebak suara santai | [0001](./docs/adr/0001-game-tebak-suara-santai.md) |
| Q2 | Platform | Web app mobile-first (PWA-lite) | [0002](./docs/adr/0002-web-app-mobile-first.md) |
| Q3 | Mode bermain | Solo untuk MVP | [0003](./docs/adr/0003-mode-bermain-solo.md) |
| Q4 | Cara menjawab | Pilihan ganda 4 opsi | [0004](./docs/adr/0004-tebakan-pilihan-ganda.md) |
| Q5 | Sumber Klip Suara | Kurasi manual, dibundel di repo | [0005](./docs/adr/0005-klip-suara-kurasi-manual.md) |
| Q6 | Struktur Tantangan | 10 Ronde tetap, tanpa timer | [0006](./docs/adr/0006-tantangan-10-ronde-tanpa-timer.md) |
| Q7 | Skor & umpan balik | 1 poin + bonus Rentetan; umpan balik instan | [0007](./docs/adr/0007-skor-dengan-bonus-rentetan.md) |
| Q8 | Akun & leaderboard | Tanpa akun; Skor Terbaik di localStorage | [0008](./docs/adr/0008-tanpa-akun-skor-terbaik-lokal.md) |
| Q9 | Stack frontend | Bun + TanStack Start (SPA) + TypeScript + Tailwind CSS | [0009](./docs/adr/0009-stack-bun-tanstack-start-spa.md) |
| Q10 | Hosting | Cloudflare Pages | [0010](./docs/adr/0010-hosting-cloudflare-pages.md) |
| Q11 | Bahasa | Bilingual ID/EN dengan toggle | [0011](./docs/adr/0011-ui-bilingual-id-en.md) |
| Q12 | Audio | Autoplay + putar ulang bebas | [0012](./docs/adr/0012-autoplay-putar-ulang-bebas.md) |
| Q13 | Pemilihan Ronde | Acak campur semua Kategori | [0013](./docs/adr/0013-tantangan-acak-campur-semua-kategori.md) |
| Q14 | Arah visual | Playful & colorful | [0014](./docs/adr/0014-visual-playful-colorful.md) |
| Q15 | Analytics | Cloudflare Web Analytics tanpa cookie | [0015](./docs/adr/0015-analytics-cloudflare-tanpa-cookie.md) |
| Q16 | Non-fungsional & tooling | Baseline sehat | [0016](./docs/adr/0016-constraint-nonfungsional-baseline.md) |
| Q17 | Jenis suara umpan balik | Efek Suara non-verbal pendek; tanpa suara ucapan | [0017](./docs/adr/0017-efek-suara-umpan-balik.md) |
| Q18 | Sumber & pemutaran Efek Suara | Berkas audio pendek dibundel (≤ ~15 KB), diputar lewat elemen audio | [0018](./docs/adr/0018-aset-efek-suara-dibundel.md) |
| Q19 | Suara bonus Rentetan | Bunyi benar + aksen bonus khusus | [0019](./docs/adr/0019-aksen-suara-bonus-rentetan.md) |
| Q20 | Kontrol bisu | Tanpa toggle bisu; ikut volume/senyap perangkat | [0020](./docs/adr/0020-tanpa-kontrol-bisu-efek-suara.md) |
| Q21 | Cakupan pemicu Efek Suara | Saat menjawab di Tantangan dan di layar Hasil | [0021](./docs/adr/0021-efek-suara-di-layar-hasil.md) |
| Q22 | Pemicu di layar Hasil | Bunyi penutup tiap tampil; aksen perayaan bila Skor Terbaik baru | [0022](./docs/adr/0022-pemicu-suara-layar-hasil.md) |
| Q23 | Efek Suara saat reduced motion | Tetap diputar; hanya animasi yang dikurangi | [0023](./docs/adr/0023-efek-suara-tetap-aktif-saat-reduced-motion.md) |
| Q24 | Volume & durasi Efek Suara | Volume tetap sedang (0,6–0,7), singkat | [0024](./docs/adr/0024-volume-dan-durasi-efek-suara.md) |

## 14. Detail yang Belum Dikunci

Detail berikut bukan keputusan produk yang mendasar dan belum ditetapkan dalam wawancara; tim implementasi boleh memilih default yang konsisten dengan ADR:

- Mekanisme berpindah ke Ronde berikutnya setelah umpan balik (tombol "Lanjut" vs otomatis).
- Apakah indikator Rentetan/bonus ditampilkan langsung selama Tantangan.
- Posisi UI toggle bahasa dan teks copywriting final.
- Nama key localStorage dan struktur folder/format modul metadata Klip Suara.
- Daftar final 30–50 Klip Suara beserta sumber/lisensi masing-masing.
- Tool lint/format yang dipakai saat scaffolding.
- Target numerik metrik keberhasilan produk (analytics MVP hanya menyediakan pageview dan Core Web Vitals).
- Aksen perayaan Skor Terbaik baru di layar Hasil boleh memakai ulang aksen bonus Rentetan atau menambah aset kecil; nama berkas dan lokasi aset Efek Suara.

**Catatan implementasi (Efek Suara, commit `a376c64`):** aksen perayaan Skor Terbaik baru memakai aset terpisah `public/audio/sfx/new-best.mp3`; kelima aset SFX ada di `public/audio/sfx/` (lihat [TECHSTACK §14](./TECHSTACK.md#14-detail-teknis-terverifikasi--catatan-tersisa)). Efek Suara Hasil diputar sekali per hasil secara sinkron di handler klik "Lihat Hasil" (sebelum navigasi ke `/hasil`) agar lolos kebijakan autoplay iOS Safari; effect di layar Hasil hanya safety net best-effort. Back/forward dengan objek hasil yang sama tidak memutar ulang. Status PRD tidak berubah.
