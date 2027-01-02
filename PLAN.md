# PLAN — Implementasi MVP What Sound Is This

**Status:** SELESAI — M0–M6 dieksekusi; production live di `https://what-sound-is-this.pages.dev` (M6 commit `4a59d07`; Efek Suara pasca-M6 commit `a376c64`). Lihat bagian 9 untuk catatan penutupan M6, bagian 10 untuk Efek Suara, dan bagian 11 untuk spesifikasi Level Klip Suara (Q25–Q33, terkunci tetapi belum diimplementasikan).
**Basis:** [PRD.md](./PRD.md), [TECHSTACK.md](./TECHSTACK.md), [GLOSSARY.md](./GLOSSARY.md), [docs/adr/](./docs/adr/), dan mockup [what sound is this.pen](https://pen.dev/d/6c036bbc-c603-4141-9a95-9ed504e220a5/what%20sound%20is%20this.pen)
**Repo:** `/Users/roberthimam/Fullstack/what-sound-is-this`
**Estimasi indikatif:** 4–6 hari kerja sampai live di Cloudflare Pages

## 1. Sasaran Akhir

Game web statis yang bisa dimainkan dari link: layar awal → Tantangan 10 Ronde → umpan balik benar/salah → Hasil → Skor Terbaik tersimpan di perangkat. Tampilan mobile & desktop mengikuti mockup yang sudah disetujui, bilingual ID/EN, playful & colorful, tanpa akun dan tanpa backend.

**Definisi selesai (Definition of Done):**

- [x] Semua FR-01–FR-11 di PRD berjalan dan terverifikasi.
- [x] Alur Tantangan penuh lulus smoke test Playwright (viewport mobile 390×844).
- [x] Unit test Skor, Rentetan, pemilihan Ronde, Pengecoh, storage, validasi konten, dan Efek Suara lulus (71 test, 8 file).
- [x] Mockup 12 frame terimplementasi; state benar/salah/English sesuai keputusan. *(Implementasi UI commit `840d733`; Nanami review UI/UX terhadap 12 frame mockup pen.dev dan memberi verdict final APPROVE di M4, termasuk state benar/salah dan English; axe 0 violations.)*
- [x] Animasi UI playful terimplementasi di Beranda, Tantangan, dan Hasil; mode `prefers-reduced-motion` berfungsi (diverifikasi E2E).
- [x] 30–50 Klip Suara asli berlisensi bebas, metadata lengkap, audio ≤ ~150 KB/klip (40 klip, 10 per Kategori; dicek di CI).
- [x] Lighthouse mobile ≥ 90; cek aksesibilitas dasar lulus (Lighthouse mobile 100/100/100/100 untuk Beranda & Tantangan; Hasil via user flow).
- [x] CI GitHub Actions hijau; production live di Cloudflare Pages dengan SPA fallback ke `/index.html` bekerja (deep link refresh 200) dan Cloudflare Web Analytics aktif tanpa cookie.
- [x] `main` sudah di-push ke `origin` (commit kode `4a59d07` sudah) dan dokumen (`PLAN.md` final) ikut ter-commit. *(Dokumen final M6 di-commit dan di-push bersama perubahan ini oleh Erwin.)*

## 2. Keputusan yang Diminta Disetujui Saat Review

Ini detail yang belum dikunci di wawancara. Rekomendasi default saya:

| # | Topik | Usulan default | Alasan |
|---|-------|----------------|--------|
| D1 | Aksi setelah umpan balik | Tombol manual `Lanjut ke Ronde X` sesuai mockup; di Ronde 10 mengarah ke layar Hasil | Mockup sudah menampilkan CTA tersebut |
| D2 | Indikator Skor & Rentetan | Tampil live di HUD tiap Ronde (pill Skor + pill Rentetan) | Mockup menampilkannya; pemain paham kenapa dapat bonus |
| D3 | Tool lint & format | **Biome** (satu tool untuk lint + format) | Cepat, tanpa konflik konfigurasi ESLint/Prettier, cocok dengan Bun + TS |
| D4 | Jumlah & sebaran Klip Suara | Target **40 Klip Suara** (10 per Kategori), minimal 8 per Kategori; total tetap 30–50 | Pengecoh selalu tersedia dan variasi antar Tantangan lebih baik |
| D5 | Nama key localStorage | `wsit.bestScore` dan `wsit.locale` | Sederhana, tidak bentrok |
| D6 | Font & token warna | Port langsung dari variabel pen.dev: Baloo 2 (display), Nunito (body), palet `bg/ink/coral/yellow/teal/green/red` yang ada di dokumen | Menjaga konsistensi dengan mockup |
| D7 | Komponen UI | Komponen Tailwind buatan sendiri + ikon Lucide; tanpa library UI kit | Mockup memakai Lucide dan gaya kustom; menghindari dependency tak perlu |
| D8 | Ikon & manifest PWA-lite | Tambah `manifest.webmanifest` + ikon 192/512 untuk Add to Home Screen; tanpa service worker/offline di MVP | Memenuhi platform PWA-lite tanpa kompleksitas cache |
| D9 | Lighthouse | Audit manual/CI ringan (mis. Lighthouse CLI) pada build production; tidak blocking merge di awal | Target ≥ 90 tetap dicek sebelum rilis |
| D10 | Cakupan bahasa Inggris | Semua layar ID diterjemahkan ke EN (copy EN Ronde/Hasil dibuat saat implementasi mengikuti GLOSSARY) | Mockup EN baru layar Beranda; ADR-0011 mewajibkan dua bahasa |
| D11 | Pendekatan animasi | **CSS keyframes + Web Animations API** dengan helper `useReducedMotion`; tanpa library animasi eksternal. Detail di bagian 4 | Ringan untuk bundle & Lighthouse, cukup untuk micro-interaction playful, mudah dimatikan untuk reduced motion |

Kalau tidak ada koreksi, saya anggap D1–D11 disetujui dan langsung dipakai di eksekusi.

## 3. Urutan Eksekusi (Milestone)

```
M0 Kesiapan repo & akses
 └─ M1 Scaffolding + tooling + 1 halaman kosong ter-build
     ├─ M2 Logika domain (TDD) + validasi konten
     ├─ M3 Kurasi 40 Klip Suara + metadata + audio
     └─ M4 UI & alur Tantangan (implementasi mockup)
         └─ M5 QA, aksesibilitas, performance
             └─ M6 CI + deploy Cloudflare Pages + launch
```

M2 dan M3 bisa berjalan paralel; M4 mulai setelah M2 stabil dan minimal 8 Klip Suara tersedia untuk uji coba.

### M0 — Kesiapan Repo & Akses

- [x] Review & setujui PLAN.md beserta D1–D11; commit `PLAN.md`.
- [x] Push `main` (commit docs + plan) ke `https://github.com/RobertHimam/what-sound-is-this.git`.
- [x] Siapkan project Cloudflare Pages (project `what-sound-is-this`, production branch `main`) dan token situs Cloudflare Web Analytics (`16823ed084d1408cbc79340707b022ad`).
- [x] Pastikan Bun sudah terpasang di mesin build/CI (CI: Bun 1.4.4).
- **Exit:** repo publik berisi docs + plan, akses Cloudflare siap.

### M1 — Scaffolding & Tooling

- [x] Scaffold TanStack Start (React + TypeScript) memakai Bun, aktifkan mode SPA (`spa.enabled: true`), tanpa Nitro/server adapter.
- [x] Pasang Tailwind CSS, font Baloo 2 + Nunito (akhirnya di-self-host di `public/fonts`, lihat M5), dan definisikan token warna dari variabel pen.dev.
- [x] Pasang Biome (lint + format), skrip `typecheck`, Bun Test, Playwright.
- [x] Verifikasi folder output build SPA dan catat path final di TECHSTACK.md (`dist/client/`). *(Catatan revisi M6: shell SPA akhirnya `dist/client/index.html`; `public/_redirects` dan `_shell.html` dihapus — lihat M6 dan ADR-0010.)*
- [x] Layout dasar mobile-first + route kosong (Beranda, Tantangan, Hasil) hanya untuk memastikan routing SPA bekerja.
- **Exit:** `bun run dev`, `bun run typecheck`, `bun run lint`, `bun test`, `bun run build` lulus; build akhir menghasilkan `dist/client/index.html` tanpa `_shell.html`/`_redirects`.

### M2 — Logika Domain (TDD)

- [x] `src/lib/scoring.ts`: +1 benar, +1 bonus saat Rentetan 3/6/9, reset saat salah, Skor maks 13, hitung ringkasan benar/bonus/salah.
- [x] `src/lib/challenge.ts`: pilih 10 `Clip` unik acak lintas Kategori, acak urutan, bentuk 4 opsi (1 benar + 3 Pengecoh dari Kategori & bahasa sama).
- [x] `src/lib/storage.ts`: baca/tulis Skor Terbaik (hanya naik) + locale (default `id`) dengan try/catch (key `wsit.bestScore`, `wsit.locale`).
- [x] `src/lib/i18n.ts`: kamus ID/EN terpusat untuk seluruh copy.
- [x] Tipe data `Category`, `Clip`, `Round`, `Challenge`, `Locale` di `src/data` / `src/types`.
- [x] Test wajib: 10 benar = 13; salah di Ronde 4 mereset bonus; 10 Klip unik; selalu 3 Pengecoh valid; Kategori dengan jawaban < 4 tidak lolos validasi; storage gagal tidak membuat app crash.
- **Exit:** seluruh unit test lulus, logika murni tanpa ketergantungan React.

### M3 — Konten & Audio

- [x] Kurasi 40 Klip Suara CC0/public domain: 10 Hewan, 10 Alat, 10 Alam, 10 Kendaraan.
- [x] Normalisasi & kompresi audio (~≤ 150 KB/klip), simpan di `public/audio/` (diverifikasi CI: 40 mp3, 0 file > 150 KB).
- [x] Metadata `id`, `categoryId`, label `id` & `en`, `audioFile`, `source`, `license` untuk tiap Klip Suara.
- [x] Test validasi konten: jumlah 30–50, tiap Kategori ≥ 4 jawaban unik, tidak ada file/label yang hilang, tidak ada ID duplikat.
- [x] Review kualitas: tiap Klip Suara dapat dikenali jelas dari suaranya, bukan suara ambigu.
- **Exit:** koleksi lengkap lolos test validasi dan review konten.

### M4 — UI & Alur (Implementasi Mockup)

- [x] Port komponen dari `Components`: Button Primary, Button Replay, Language Toggle, Category Chip, Status Bar Mobile, Answer Option (default/correct/wrong), HUD pills, Round Dots, Listen Card, Feedback Card, CTA Lanjut.
- [x] Layar `Beranda`: hero "Suara apa ini?", toggle ID/EN, Skor Terbaik, badge Kategori, langkah 1–2–3, CTA Mulai Tantangan.
- [x] Layar `Tantangan`: HUD Skor + Rentetan, heading Ronde X dari 10, 10 dot progres, Listen Card (autoplay, fallback tombol Putar, putar ulang bebas), 4 opsi, umpan balik benar/salah, CTA `Lanjut ke Ronde X`.
- [x] Layar `Hasil`: ringkasan Skor, maks 13, progres Skor, rincian benar/bonus/salah, update Skor Terbaik, CTA Main Tantangan Baru + Kembali ke Beranda.
- [x] Semua status dalam bahasa aktif (ID/EN); preferensi bahasa tersimpan.
- [x] Perilaku autoplay: tangani `play()` yang ditolak → tombol Putar; preload Klip Suara berikutnya bila memungkinkan.
- [x] Responsif 390px (mobile) dan 1440px (desktop) sesuai frame pen.dev.
- [x] Implementasi seluruh animasi playful di bagian 4 (waveform dance, confetti, shake, pop, count-up, stagger) memakai CSS keyframes + Web Animations API, dengan fallback `prefers-reduced-motion`.
- [x] Aksesibilitas: fokus keyboard terlihat, ARIA pada tombol audio dan grup opsi, kontras teks.
- **Exit:** seluruh alur bisa dimainkan end-to-end; perbandingan visual dengan 12 frame mockup disetujui (Nanami, verdict final APPROVE di M4; axe 0 violations); semua animasi di bagian 4 berfungsi dan tidak memblokir input.

### M5 — QA, Performa, Aksesibilitas

- [x] Smoke test Playwright: buka Beranda → mulai → jawab 10 Ronde → Hasil → Skor Terbaik tersimpan → mulai Tantangan baru.
- [x] Test tambahan: toggle bahasa persist, putar ulang audio, refresh di tengah Tantangan (Skor Terbaik tetap ada), storage diblokir.
- [ ] QA manual lintas browser (2 versi terakhir Chrome, Safari, Firefox, Edge; utamakan iOS Safari & Android Chrome untuk autoplay). *(Sebagian: E2E Playwright berjalan di Chromium, Firefox, dan WebKit; belum diuji di perangkat fisik iOS Safari/Android Chrome.)*
- [x] Lighthouse mobile ≥ 90 pada build production; cek ukuran total aset audio (Lighthouse mobile 100/100/100/100 untuk Beranda & Tantangan; Hasil via user flow).
- [x] Cek aksesibilitas dasar (keyboard, kontras, ARIA, reduced motion).
- [x] QA animasi: tidak ada layout shift/horizontal scroll saat animasi berjalan; input tidak pernah tertunda oleh animasi; mode `prefers-reduced-motion` (emulasi Playwright) mematikan loop/confetti/shake.
- **Exit:** tidak ada bug blocker; temuan minor terdokumentasi (lihat bagian 9).

### M6 — CI, Deploy & Launch

- [x] GitHub Actions: `bun install --frozen-lockfile` → typecheck → lint → `bun test` → E2E Playwright 3 browser (Chromium, Firefox, WebKit; PulseAudio null sink untuk audio Firefox headless) → `bun run build` → verifikasi output build (index.html ada; tidak ada `_shell.html`/`_redirects`/`404.html`; 40 audio ≤ 150 KB; font ada).
- [x] Cloudflare Pages project `what-sound-is-this`: build `bun run build`, output directory `dist/client/`, deploy production via direct upload `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --force`. SPA fallback otomatis ke `/index.html`; `_redirects` dan `_shell.html` dihapus (lihat ADR-0010).
- [x] Pasang beacon Cloudflare Web Analytics via env publik `VITE_CF_BEACON_TOKEN` saat build; terverifikasi beacon terpanggil, 0 cookie, tanpa data pribadi, tanpa console error.
- [x] Deploy preview (`https://preview.what-sound-is-this.pages.dev`); cek deep link (refresh di `/tantangan` dan `/hasil` tidak 404).
- [x] Deploy production dari `main` (commit `4a59d07`); uji asap URL produksi `https://what-sound-is-this.pages.dev`.
- [x] Update dokumen (PLAN.md status selesai, catatan versi/TECHSTACK, ADR-0010), commit, push, dan lapor hasil. *(Dokumen final M6 di-commit dan di-push bersama perubahan ini oleh Erwin.)*
- **Exit:** MVP live di URL Cloudflare Pages, CI hijau, semua checklist DoD tercentang kecuali butir yang dianotasi.

## 4. UI Animation & Micro-interactions (Playful)

Prinsip: animasi harus terasa **hidup, lucu, dan memantul** (spring/overshoot), tetapi tetap cepat, tidak menghalangi input, dan hanya memakai `transform`/`opacity` agar tidak menimbulkan layout shift.

### 4.1 Motion Tokens

| Token | Nilai | Kegunaan |
|-------|-------|----------|
| `--dur-tap` | 120 ms | Tekan tombol, squash ikon |
| `--dur-fast` | 180 ms | Hover lift, slide toggle bahasa |
| `--dur-base` | 260 ms | Munculnya kartu umpan balik, transisi Ronde |
| `--dur-pop` | 320 ms | Pop opsi jawaban, shake jawaban salah |
| `--dur-celebrate` | 600–800 ms | Confetti, count-up Skor, trophy bounce |
| `--dur-loop` | 1.4–2.4 s | Loop idle waveform, napas CTA |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Efek memantul/overshoot |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Masuk/keluar halus |
| `--stagger` | 40–60 ms | Kemunculan berurutan untuk opsi/baris/chip |

### 4.2 Animasi per Layar

| Layar / Pemicu | Animasi playful | Detail teknis |
|----------------|-----------------|---------------|
| **Beranda — load** | Chip Kategori muncul berurutan (pop + fade naik); badge piala memantul sekali jika ada Skor Terbaik | Stagger 50 ms; scale `0.9 → 1.04 → 1` |
| **Beranda — idle** | Ikon earphone bergoyang pelan (`±4°` tiap 3 dtk); bar waveform di kartu contoh menari naik-turun; CTA "Mulai Tantangan" bernapas (`scale 1 → 1.02`) | Loop halus, bukan gerakan besar; berhenti di reduced motion |
| **Tombol (semua)** | Tekan: mengecil `scale 0.96`; desktop hover: terangkat `-2px`; ikon panah bergeser `+3px` saat hover CTA | `--dur-tap`, `--dur-fast` |
| **Toggle bahasa** | Pil aktif meluncur dengan overshoot; copy berganti dengan fade singkat | 180 ms `--ease-pop` |
| **Tantangan — Ronde mulai** | Kartu dengar + opsi muncul staggered (fade + naik 10 px); dot Ronde aktif berdenyut lembut | Stagger 40 ms; dot coral `scale 1 → 1.25 → 1` |
| **Tantangan — audio diputar** | Bar waveform menari lebih energik selama audio berbunyi; saat pause/selesai kembali ke amplitudo rendah | ScaleY bergantian per bar (fase berbeda), hanya `transform` |
| **Tantangan — jawaban BENAR** | Opsi benar pop (`1 → 1.04 → 1`), centang membal muncul; **confetti kecil** (10–14 potongan coral/kuning/teal/hijau) meledak dari kartu benar; HUD Skor bump + chip `+1` melayang naik lalu fade; jika bonus Rentetan: pil Rentetan bergetar lucu, api bergoyang, badge `Bonus +1` pop | Confetti overlay `pointer-events: none`, `aria-hidden`, auto-cleanup ≤ 900 ms; input tetap aktif |
| **Tantangan — jawaban SALAH** | Opsi salah shake kiri-kanan (`±6px`, 2–3 siklus); opsi benar hijau berdenyut sekali; kartu umpan balik meluncur naik 12 px + fade | Tanpa confetti; shake 320 ms; tidak menunda tombol Lanjut |
| **Tantangan — lanjut Ronde** | Konten Ronde lama fade-out ringan, Ronde baru fade + slide 12 px; CTA `Lanjut ke Ronde X` muncul dengan bounce kecil | 220–260 ms `--ease-out` |
| **Hasil — load** | Piala memantul + miring kiri-kanan sekali; angka Skor count-up `0 → Skor` (700 ms); progress bar tumbuh ke `Skor/13` (800 ms); baris rincian muncul staggered; badge "Skor Terbaik baru" pop + kilau | Count-up pakai `requestAnimationFrame`/WAAPI; hormati reduced motion |
| **Hasil — rekor baru** | Confetti lebih besar (18–24 potongan) sekali dari badge rekor; piala `scale 1 → 1.12 → 1` | Hanya jika Skor > Skor Terbaik sebelumnya |

### 4.3 Aturan Aman

- **`prefers-reduced-motion: reduce`**: matikan semua loop, bounce, shake, confetti, dan count-up; ganti dengan fade/opacity ≤ 150 ms atau perubahan instan. Waveform menjadi statis.
- **Tidak memblokir input**: pemain bisa langsung memilih opsi / menekan CTA kapan pun; animasi bersifat dekoratif dan tidak mengunci state.
- **Tanpa layout shift**: hanya `transform`, `opacity`, `filter`; tidak menganimasikan `width/height/top/left`; ruang confetti memakai layer `position: fixed`.
- **Batas performa**: loop idle dijeda saat tab tersembunyi (`document.hidden`); partikel confetti dibersihkan setelah selesai; tidak ada library animasi eksternal (D11).
- **Konsisten dengan warna & karakter**: confetti memakai palet coral/kuning/teal/hijau dari token; gerakan terasa ramah dan lucu, bukan berlebihan.

## 5. Pembagian Peran

| Bagian | Pemilik |
|--------|---------|
| Orkestrasi, urutan kerja, laporan | Erwin |
| Implementasi kode & konten teknis (M1–M6) | Allen |
| Review kode & logika Skor | Senku |
| Review keamanan & privasi (localStorage, analytics, tanpa data pribadi) | L |
| Review UI/UX terhadap mockup & aksesibilitas | Nanami |
| Dokumen & catatan rilis | Shiroe (bila diperlukan) |

## 6. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Mode SPA TanStack Start masih bergerak / output build berbeda dari dugaan | Scaffolding molor | Verifikasi `spa.enabled` dan folder output di M1 sebelum fitur dibangun; kunci versi di `bun.lock`. Catatan final: shell default `_shell.html` + `_redirects` ternyata memicu redirect loop di Cloudflare Pages; diganti `spa.prerender.outputPath: "/index.html"` (commit `4a59d07`, ADR-0010) |
| Autoplay diblokir di mobile (khususnya iOS Safari) | Klip tidak terdengar | Fallback tombol Putar + uji di perangkat/browser nyata sejak M4 |
| Lisensi/kualitas Klip Suara tidak seragam | Masalah hukum atau permainan tidak adil | Catat sumber & lisensi per klip; review kualitas; test validasi konten |
| Copy EN layar Ronde/Hasil belum ada di mockup | UI EN tertinggal | Tulis kamus EN bersamaan dengan tiap komponen; review istilah dengan GLOSSARY |
| Skor/Rentetan salah di edge case | Ketidakadilan permainan | Unit test eksplisit dari tabel aturan PRD (Ronde 3/6/9, reset, maks 13) |
| Kredensial Cloudflare belum tersedia saat M6 | Deploy tertunda | Siapkan sejak M0; bila perlu gunakan form/Vault untuk token, jangan pernah masuk repo |
| Versi bahasa Inggris hanya ada di Beranda pada mockup | Inkonsistensi visual | Pakai komponen & token yang sama; hanya ganti copy |
| Animasi playful mengganggu performa/aksesibilitas atau memblokir input | Pengalaman buruk, Lighthouse turun | Hanya `transform`/`opacity`; tanpa library; mode reduced motion; QA khusus di M5; partikel auto-cleanup |

## 7. Di Luar Plan Ini (Backlog Post-MVP)

- Akun, login, leaderboard global, sinkronisasi lintas perangkat.
- Hot-seat dan multiplayer online.
- Mode pilih Kategori, timer, sistem nyawa, mode endless.
- Unggah Klip Suara pengguna dan impor katalog API.
- Bahasa selain ID/EN.
- Service worker/offline penuh, notifikasi push, analytics event per pemain.
- Haptic feedback, animasi 3D/WebGL, dan audit aksesibilitas otomatis dan target Lighthouse ≥ 95. (Efek Suara umpan balik sudah masuk lingkup lewat wawancara lanjutan Q17–Q24 — lihat bagian 10.)

## 8. Yang Saya Butuhkan dari Review Ini

1. Setujui PLAN.md atau koreksi bagian mana (terutama D1–D11 di bagian 2 dan spesifikasi animasi di bagian 4).
2. Konfirmasi akses/token Cloudflare Pages + Web Analytics (boleh nanti saat M6, tapi lebih baik disiapkan di M0).
3. Konfirmasi 40 Klip Suara (10 per Kategori) dan sumber lisensi mana yang Anda preferensikan — kalau tidak ada preferensi, saya pakai CC0/public domain dan catat sumbernya.

Setelah PLAN disetujui, saya mulai M0 dan melaporkan hasil tiap milestone sebelum lanjut ke milestone berikutnya.

## 9. Catatan Penutupan (M6)

**Production:** `https://what-sound-is-this.pages.dev` — Cloudflare Pages project `what-sound-is-this`, production branch `main`, direct upload via `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --force`. Deploy production terakhir: commit `4a59d07`. Preview alias: `https://preview.what-sound-is-this.pages.dev`.

**Output build (`dist/client/`):**
- Shell SPA adalah `dist/client/index.html` (`vite.config.ts`: `spa.prerender.outputPath: "/index.html"`).
- Tidak ada `_shell.html`, `_redirects`, maupun `404.html`. Cloudflare Pages otomatis fallback ke `/index.html` untuk rute yang tidak cocok selama tidak ada `404.html` di root.
- Alasan perubahan: aturan `_redirects` `/* /_shell.html 200` memicu redirect loop karena Pages membuang akhiran `.html` (308 ke `/_shell`). Detail di [ADR-0010](./docs/adr/0010-hosting-cloudflare-pages.md).
- Berisi juga `assets/`, `audio/` (40 mp3, masing-masing ≤ 150 KB), `fonts/`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `robots.txt`.

**Analytics:** beacon `static.cloudflareinsights.com/beacon.min.js` disuntik di `src/routes/__root.tsx` hanya bila env build `VITE_CF_BEACON_TOKEN` terisi. Token situs publik `16823ed084d1408cbc79340707b022ad` (host `what-sound-is-this.pages.dev`, `auto_install: false` di dashboard). Build CI tanpa env tidak menyertakan beacon; build deploy menyertakannya. Terverifikasi di production: beacon terpanggil, 0 cookie, tanpa data pribadi, tanpa console error.

**Font:** di-self-host di `public/fonts/` (`baloo-2-latin-var.woff2`, `nunito-latin-var.woff2`, lisensi OFL), bukan Google Fonts; `font-display: optional`; preload di `src/routes/__root.tsx`. CLS 0.

**Test & CI:** Playwright projects kini benar-benar Chromium, Firefox, WebKit (`browserName` eksplisit); 14 test E2E × 3 browser = 42 test lulus. `.github/workflows/ci.yml`: Bun 1.4.4, frozen lockfile, typecheck, lint, unit test (58 test), Playwright 3 browser + PulseAudio null sink untuk audio Firefox headless, build, verifikasi output build. Lighthouse mobile 100/100/100/100 untuk Beranda & Tantangan; Hasil via user flow. *(Snapshot M6; setelah Efek Suara pasca-M6: 71 unit test / 8 file dan 19 test E2E × 3 browser = 57 — lihat bagian 10.)*

**PWA-lite:** `public/manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `robots.txt`. Verifikasi production: `/`, `/tantangan`, `/hasil` refresh 200 (`/hasil` tanpa sesi di-redirect SPA ke `/`), audio 200, beacon jalan, 0 cookie, tanpa error.

**Catatan minor yang tersisa:**
- Belum diuji di perangkat fisik iOS Safari / Android Chrome (hanya emulasi Playwright). Catatan pasca-M6 untuk Efek Suara: SFX Hasil sudah dipindah sinkron ke gestur klik "Lihat Hasil" sebagai mitigasi autoplay iOS, tetapi QA perangkat fisik tetap belum dilakukan.
- Efek Suara umpan balik (Q17–Q24) diimplementasikan setelah M6 — lihat bagian 10.
- Kategori Lighthouse `agentic-browsing` tidak diminta dan tidak diukur.
- `auto_install: false` adalah setelan dashboard Cloudflare, tidak dapat diverifikasi dari repo.

## 10. Lanjutan Pasca-M6 — Efek Suara Umpan Balik (Q17–Q24)

**Status:** SELESAI & TERVERIFIKASI — diimplementasikan di commit `a376c64` ("feat: add feedback sound effects for answers and results"), di-push ke `main`, dan ter-deploy ke production. Spesifikasi dikunci di commit `48c686c`. Sumber keputusan: [GLOSSARY.md](./GLOSSARY.md), [docs/adr/0017](./docs/adr/0017-efek-suara-umpan-balik.md)–[0024](./docs/adr/0024-volume-dan-durasi-efek-suara.md), [PRD §7.3, §8.3 & FR-12](./PRD.md), [TECHSTACK §7.1](./TECHSTACK.md).

| Aspek | Keputusan | Implementasi terverifikasi |
|-------|-----------|----------------------------|
| Jenis | Efek Suara non-verbal pendek: bunyi ceria untuk benar, bunyi lembut menurun untuk salah; tanpa suara ucapan (ADR-0017) | 5 aset MP3 di `public/audio/sfx/` (`correct`, `wrong`, `bonus`, `result`, `new-best`) |
| Aset & pemutaran | Berkas audio pendek dibundel di repo (dibuat sendiri, bebas lisensi, ≤ ~15 KB per bunyi), diputar lewat `HTMLAudioElement` seperti Klip Suara; tanpa sintesis Web Audio (ADR-0018) | Disintesis `scripts/generate-sfx.py` (Python stdlib + ffmpeg libmp3lame), lisensi CC0 1.0, README di `public/audio/sfx/README.md`; MP3 mono 44,1 kHz 64 kbps, 5.059/5.268/5.059/7.358/8.194 byte, durasi 0,55–0,95 dtk, total 30.938 byte; diputar `src/lib/sfx.ts` |
| Pemicu di Tantangan | Benar → bunyi benar; bila bonus Rentetan (3/6/9) → ditambah aksen bonus singkat; salah → bunyi salah (ADR-0017, ADR-0019) | `sfxForAnswer` di `src/lib/sfx.ts`; dipanggil sinkron di handler klik jawaban `src/routes/tantangan.tsx`; preload saat mount |
| Pemicu di Hasil | Setiap kali layar Hasil tampil → bunyi penutup; bila Skor Terbaik baru → aksen perayaan khusus; Beranda tanpa Efek Suara (ADR-0021, ADR-0022) | `sfxForResult` + `playResultSfx` idempoten per objek `GameResult` (WeakSet); diputar sinkron di handler klik "Lihat Hasil" sebelum `navigate`; effect di `src/routes/hasil.tsx` hanya safety net best-effort; back/forward dengan objek hasil sama tidak memutar ulang |
| Kontrol | Tanpa toggle bisu; ikut volume/senyap perangkat (ADR-0020) | Tidak ada state/tombol bisu |
| Reduced motion | Efek Suara tetap diputar; hanya animasi yang dikurangi (ADR-0023) | Logika SFX tidak bergantung pada `prefers-reduced-motion` |
| Volume & durasi | Tetap sedang (sekitar 0,6–0,7), tidak lebih keras dari Klip Suara, singkat (ADR-0024) | `SFX_VOLUME = 0.65` |
| Ketahanan | Kegagalan pemutaran diabaikan diam-diam; umpan balik visual tetap dan tidak terhambat (ADR-0024) | `playSfx`/`preloadSfx` menangkap semua error; tidak memblokir UI |

**Kriteria selesai:**

- [x] Bunyi benar, salah, aksen bonus Rentetan, bunyi penutup Hasil, dan aksen perayaan Skor Terbaik baru tersedia (5 aset; aksen perayaan memakai aset `new-best`).
- [x] Tiap aset ≤ ~15 KB (terbesar 8.194 byte; batas CI ≤ 15.360 byte).
- [x] Unit test untuk pemetaan & idempotensi SFX (`src/lib/sfx.test.ts`); E2E untuk pemicu benar/salah/bonus/Hasil (`e2e/sfx.spec.ts`, 5 test × 3 browser).
- [x] Verifikasi ukuran & keberadaan aset SFX di CI (`.github/workflows/ci.yml`: 5 klip SFX dirujuk ada di `dist/client/audio/sfx`, masing-masing ≤ 15.360 byte, jumlah cocok; cek 40 klip ≤ 150 KB tetap).
- [x] Test: `bun run test` → 71 pass, 0 fail, 8 file (sebelumnya 58/7); E2E → 19 test × 3 browser = 57 passed (sebelumnya 14 × 3 = 42); typecheck & lint lulus (38 file); build lulus (`dist/client/audio/sfx` berisi 5 mp3 + README, 40 klip tetap).
- [x] Lighthouse mobile (build vite preview): Beranda 100/100/100/100, Tantangan 100/100/100/100; Hasil via user flow, tidak ada perubahan layout/UI.
- [x] Review: Senku CHANGES REQUESTED (SFX Hasil di `useEffect` rawan diblokir iOS Safari) → diperbaiki menjadi sinkron di gestur klik + idempoten → Senku APPROVE.
- [x] Production ter-deploy dari commit `a376c64`: build dengan `VITE_CF_BEACON_TOKEN=16823ed084d1408cbc79340707b022ad`, lalu `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --commit-dirty=true --force`. Production live `https://what-sound-is-this.pages.dev`; preview alias masih deployment sebelumnya (tidak di-deploy ulang).
- [x] Uji asap production (Chromium mobile 390×844, RNG deterministik): Beranda tanpa request/play SFX; masuk Tantangan preload 5 aset; 10 jawaban salah → `wrong.mp3` tiap Ronde; 10 jawaban benar → `correct.mp3` (Ronde 1,2,4,5,7,8,10) dan `correct`+`bonus` (Ronde 3,6,9); layar Hasil skor 13 + Skor Terbaik baru → `result.mp3` + `new-best.mp3`, play tercatat saat path masih `/tantangan` (sinkron sebelum navigasi), volume 0.65, `currentTime` 0; toggle bahasa di Hasil tidak menambah play; beacon terpanggil (6 request); 0 cookie; tanpa console/page error. Aset SFX production 200 `audio/mpeg` ukuran sesuai; `/`, `/tantangan`, `/hasil` 200; beacon ada di HTML.

**Catatan minor yang tersisa:**
- Belum ada QA fisik iOS Safari/Android Chrome (hanya emulasi Playwright); SFX Hasil sudah dipindah ke gestur klik untuk mitigasi autoplay iOS.
- Preview alias `https://preview.what-sound-is-this.pages.dev` masih menunjuk deployment sebelum `a376c64` (tidak di-deploy ulang).

## 11. Lanjutan — Level Klip Suara (Q25–Q33)

**Status:** SPESIFIKASI TERKUNCI — **belum diimplementasikan**. Keputusan produk dikunci di [GLOSSARY.md](./GLOSSARY.md) dan [ADR-0025](./docs/adr/0025-level-klip-suara-dikurasi-manual.md)–[ADR-0033](./docs/adr/0033-label-level-dua-bahasa.md); dokumen ([PRD](./PRD.md), [TECHSTACK](./TECHSTACK.md)) sudah diperbarui. Kode, data klip, test, dan CI belum diubah; production masih perilaku tanpa Level (40 klip, satu Skor Terbaik global).

| Aspek | Keputusan | Target implementasi |
|-------|-----------|---------------------|
| Dasar Level | Kurasi manual per klip: Mudah / Sedang / Sulit berdasarkan seberapa instan sumber suara dikenali (ADR-0025) | Field `level: 'mudah' \| 'sedang' \| 'sulit'` di setiap `Clip`; validasi menolak nilai kosong/tak dikenal |
| Bentuk Tantangan | Pemain memilih Level di Beranda; satu Tantangan tetap 10 Ronde, semua klip diambil acak tanpa duplikat dari Level terpilih saja (ADR-0026) | `createChallenge` menerima `level`; pilihan Ronde lintas Kategori di dalam Level itu |
| Pengecoh | Harus satu Kategori dan satu Level dengan jawaban benar (ADR-0027) | Pemilihan Pengecoh memfilter `categoryId` + `level`; validasi ≥ 4 label unik per Kategori × Level per locale dan ≥ 10 klip per Level |
| Skor Terbaik | Tiga rekor terpisah per Level; Skor maks 13 di semua Level; rekor lama dimigrasikan ke Mudah (ADR-0028) | `BestScore` per Level di localStorage; `GameResult` membawa `level` + `previousBest`/`bestScore` level itu; baca `wsit.bestScore` lama → `mudah` |
| Koleksi | 72 klip: 24 per Level, 6 per Kategori × Level; 40 klip lama diberi Level + 32 klip baru (8 per Kategori); ≤ ~150 KB per klip (ADR-0029) | Metadata 40 klip lama diberi `level`; kurasi 32 klip baru; CI cek 72 file `.mp3` ≤ 150 KB |
| Sumber klip baru | Wikimedia Commons, CC0/public domain, kurasi manual; `source` + `license` per klip; MP3 mono ~64 kbps (ADR-0030) | Unduh, konversi, catat sumber/lisensi, review kualitas |
| Pemilih Level | Tiga tombol Mudah · Sedang · Sulit di Beranda, bawaan Mudah, pilihan diingat di perangkat; Beranda menampilkan Skor Terbaik Level terpilih; satu tombol "Mulai" (ADR-0031) | State Level di aplikasi + localStorage preferensi Level; Skor Terbaik Beranda mengikuti Level terpilih |
| Layar Hasil | Chip Level di dekat Skor; "Main Tantangan Baru" langsung memulai Tantangan di Level yang sama; ganti Level lewat "Kembali ke Beranda" (ADR-0032) | `GameResult.level` dipakai untuk label dan tantangan berikutnya |
| Label Level | Teks polos dua bahasa: Mudah/Sedang/Sulit — Easy/Medium/Hard; tanpa ikon/warna khusus; nilai internal `mudah`/`sedang`/`sulit` (ADR-0033) | Kamus `i18n.ts` + label Level di pemilih, chip Hasil, dan pesan validasi |

**Kriteria selesai (rencana):**

- [ ] Semua 72 Klip Suara ber-Level (24 per Level, 6 per Kategori × Level), lolos validasi katalog, masing-masing ≤ ~150 KB, metadata `source`/`license` lengkap.
- [ ] Pemilih Level di Beranda (bawaan Mudah, pilihan diingat, label ID/EN) dan Skor Terbaik Level terpilih tampil.
- [ ] Tantangan memakai satu Level penuh; Pengecoh selalu dari Kategori × Level yang sama; Skor, Rentetan, bonus, dan 10 Ronde tidak berubah.
- [ ] Rekor per Level tersimpan terpisah; rekor lama `wsit.bestScore` termigrasikan ke Mudah; "Skor Terbaik baru" hanya dibandingkan dengan rekor Level yang dimainkan.
- [ ] Layar Hasil menampilkan chip Level; "Main Tantangan Baru" mempertahankan Level.
- [ ] Unit test baru (pemilihan per Level, Pengecoh Kategori × Level, validasi katalog, storage/migrasi, preferensi Level, label bilingual) dan E2E baru (pemilih Level, Tantangan per Level, rekor terpisah, chip Hasil, Main Tantangan Baru) lulus di 3 browser; CI hijau; Lighthouse mobile tetap ≥ 90.
- [ ] Review kode (Senku), UI/UX (Nanami), dan dokumentasi final (Shiroe) setelah implementasi; deploy production + uji asap.

**Di luar lingkup bagian ini:** mode pilih Kategori, Level yang mengubah panjang Tantangan atau Skor, tabel semua rekor di Beranda, dan data pemain/backend.
