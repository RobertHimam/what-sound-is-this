# TECHSTACK — What Sound Is This

**Status:** Final (M0–M6 selesai; Efek Suara pasca-M6 commit `a376c64`; Level Klip Suara Q25–Q33 spesifikasi terkunci, belum diimplementasikan) — awalnya draft terkunci dari wawancara grill-with-docs (Q1–Q16), detail teknis di bagian 9–14 diperbarui sesuai implementasi terverifikasi
**Dokumen terkait:** [PRD.md](./PRD.md), [GLOSSARY.md](./GLOSSARY.md), [docs/adr/](./docs/adr/)
**Cakupan:** MVP web app statis tanpa backend

## 1. Ringkasan Stack

| Lapisan | Pilihan | Alasan / ADR |
|---------|---------|--------------|
| Bahasa | **TypeScript** | Satu bahasa untuk seluruh kode; type-safety untuk model Klip Suara, opsi, dan Skor |
| Runtime, package manager, test runner | **Bun** | Install/build cepat, sekaligus test runner untuk Bun Test ([ADR-0009](./docs/adr/0009-stack-bun-tanstack-start-spa.md)) |
| Framework UI & routing | **TanStack Start** (React) dalam **mode SPA** | Routing type-safe + React; tanpa SSR/server runtime di produksi |
| Build tool | **Vite** | Bagian dari toolchain TanStack Start; konfigurasi `spa.enabled: true` ([ADR-0009](./docs/adr/0009-stack-bun-tanstack-start-spa.md)) |
| Styling | **Tailwind CSS** | Styling util-first untuk UI mobile-first playful & colorful ([ADR-0014](./docs/adr/0014-visual-playful-colorful.md)) |
| Hosting | **Cloudflare Pages** | Aset statis di CDN; SPA fallback otomatis ke `/index.html` ([ADR-0010](./docs/adr/0010-hosting-cloudflare-pages.md)) |
| Analytics | **Cloudflare Web Analytics** | Pageview agregat tanpa cookie; beacon hanya disuntik saat build dengan `VITE_CF_BEACON_TOKEN` ([ADR-0015](./docs/adr/0015-analytics-cloudflare-tanpa-cookie.md)) |
| Penyimpanan | **localStorage** | Hanya Skor Terbaik per Level, preferensi bahasa, dan preferensi Level; tanpa database ([ADR-0008](./docs/adr/0008-tanpa-akun-skor-terbaik-lokal.md), [ADR-0011](./docs/adr/0011-ui-bilingual-id-en.md), [ADR-0028](./docs/adr/0028-skor-terbaik-per-level.md), [ADR-0031](./docs/adr/0031-pemilih-level-tiga-tombol-di-beranda.md)) |
| Test | **Bun Test** + **Playwright** | 71 unit test (8 file); 19 test E2E × 3 browser (Chromium, Firefox, WebKit) = 57 test ([ADR-0016](./docs/adr/0016-constraint-nonfungsional-baseline.md)) |
| CI | **GitHub Actions** | Bun 1.4.4, frozen lockfile: typecheck, lint, unit test, E2E 3 browser, build, verifikasi output build |

Tidak ada: backend API, database, auth, server functions, SSR produksi, payment, atau layanan suara pihak ketiga.

## 2. Arsitektur

```
Browser (mobile-first)
  └─ SPA statis di Cloudflare Pages
       ├─ UI React (TanStack Start/Router mode SPA) + Tailwind CSS
       ├─ Modul data Klip Suara + file audio (aset build statis)
       ├─ Logika permainan di klien (pemilihan Ronde, Skor, Rentetan)
       ├─ localStorage: Skor Terbaik per Level + preferensi bahasa + preferensi Level
       └─ Cloudflare Web Analytics beacon (tanpa cookie)
```

- Seluruh logika permainan berjalan di klien; tidak ada panggilan jaringan ke backend saat bermain.
- Aset audio, font, dan metadata disajikan dari domain yang sama.
- Hasil build adalah situs statis dengan shell SPA `dist/client/index.html`; rute non-aset yang tidak cocok dengan file dilayani `/index.html` oleh fallback otomatis Cloudflare Pages (tanpa `_redirects`).

## 3. TanStack Start Mode SPA

Aktifkan mode SPA di `vite.config.ts` dengan shell SPA ditulis sebagai `index.html`:

```ts
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tanstackStart({
      spa: {
        enabled: true,
        prerender: {
          outputPath: '/index.html',
        },
      },
    }),
  ],
})
```

- Build SPA menghasilkan shell statis `dist/client/index.html` (prerender root route). Tidak ada `_shell.html` maupun `_redirects` di output.
- `outputPath: '/index.html'` wajib: nama default `_shell.html` memicu redirect loop di Cloudflare Pages (lihat [ADR-0010](./docs/adr/0010-hosting-cloudflare-pages.md)).
- Tidak ada server function atau server route; jangan menambahkan `nitro`/adapter server.
- Jika perlu mematikan SSR secara eksplisit untuk route, gunakan `defaultSsr: false` di `src/start.ts`.
- Rute aplikasi diatur dengan file-based routing TanStack Router: layar awal, layar Tantangan, layar hasil.

## 4. Data & Konten

- **Metadata Klip Suara** disimpan sebagai modul TypeScript/JSON yang di-import saat build (tanpa fetch runtime):

```ts
export type Locale = 'id' | 'en'
export type Level = 'mudah' | 'sedang' | 'sulit'

export interface Category {
  id: string
  name: Record<Locale, string>
}

export interface Clip {
  id: string
  categoryId: string
  level: Level              // ditetapkan manual saat kurasi (ADR-0025)
  answer: Record<Locale, string>
  audioFile: string        // path aset di folder public/audio
  source: string
  license: string
}

export interface Round {
  clipId: string
  options: { clipId: string; label: string; isCorrect: boolean }[]
}
```

- **Aturan konten** (dari [ADR-0005](./docs/adr/0005-klip-suara-kurasi-manual.md), [ADR-0004](./docs/adr/0004-tebakan-pilihan-ganda.md), [ADR-0013](./docs/adr/0013-tantangan-acak-campur-semua-kategori.md), [ADR-0025](./docs/adr/0025-level-klip-suara-dikurasi-manual.md)–[ADR-0027](./docs/adr/0027-pengecoh-kategori-dan-level-sama.md), [ADR-0029](./docs/adr/0029-koleksi-72-klip-tiga-level.md)):
  - Target kurasi **72 `Clip`**: 4 `Category` (hewan, alat, alam, kendaraan) × 3 `Level` (mudah, sedang, sulit) × 6 klip; 40 klip lama diberi `level`, 32 klip baru ditambahkan (8 per Kategori).
  - Validasi katalog: setiap Level minimal 10 klip berbeda; setiap kombinasi Kategori × Level minimal 4 label jawaban unik per locale (`id` dan `en`); `level` wajib salah satu dari `mudah`/`sedang`/`sulit`; keempat Kategori hadir di setiap Level.
  - Setiap Tantangan: 10 `Clip` berbeda, dipilih acak dari seluruh Kategori **di dalam Level terpilih**; urutan diacak.
  - Pengecoh diambil acak dari jawaban lain di `categoryId` **dan** `level` yang sama, dalam bahasa aktif.
  - Angka 72 adalah target kurasi, bukan angka yang dikunci validasi.
- **File audio** disimpan di folder publik (mis. `public/audio/<id>.mp3`), terkompresi sekitar ≤ 150 KB per klip.
- Tidak ada unggahan pengguna, API katalog, atau database.

## 5. State & Penyimpanan Lokal

| Data | Lokasi | Aturan |
|------|--------|--------|
| Tantangan berjalan (`level`, `rounds`, `score`, `streak`, `currentRoundIndex`) | State React di memori | Hilang saat halaman ditutup; tidak dikirim ke mana pun |
| Skor Terbaik per Level | `localStorage` | Integer 0–13 untuk masing-masing Level; diperbarui hanya jika Skor akhir lebih tinggi dari rekor Level itu |
| Preferensi bahasa | `localStorage` | `'id'` (default) atau `'en'`; dibaca saat aplikasi dimuat |
| Preferensi Level | `localStorage` | `'mudah'` (default) / `'sedang'` / `'sulit'`; nilai tidak dikenal/kosong jatuh ke `mudah` |

- Nama key penyimpanan: `wsit.bestScore` (rekor era tanpa Level, dimigrasikan menjadi rekor **Mudah**), `wsit.locale`, key rekor per Level dan key preferensi Level ditentukan saat implementasi mengikuti pola `wsit.*` (lihat [PLAN §11](./PLAN.md)).
- Bungkus akses `localStorage` dengan try/catch agar aplikasi tetap berjalan bila storage diblokir browser; pembacaan nilai tak dikenal/korup selalu jatuh ke default yang aman (rekor tidak ada, locale `id`, level `mudah`).

## 6. Logika Permainan (Modul Murni)

Pisahkan logika berikut sebagai fungsi murni agar mudah diuji dengan Bun Test:

| Modul | Tanggung jawab |
|-------|----------------|
| `challenge.ts` | Memilih 10 `Clip` unik secara acak dari satu Level, mengacak urutan, membentuk 4 opsi per Ronde dengan Pengecoh dari Kategori dan Level yang sama |
| `scoring.ts` | Menambah poin +1 saat benar, +1 bonus saat Rentetan mencapai 3, reset Rentetan saat salah, Skor maks 13 |
| `storage.ts` | Baca/tulis Skor Terbaik per Level (plus migrasi `wsit.bestScore` → Mudah), preferensi Level, dan locale dengan aman |
| `i18n.ts` | Kamus string UI `id`/`en` terpusat untuk semua teks dan label |

## 7. Audio

- Gunakan `HTMLAudioElement` di klien.
- Saat Ronde tampil, panggil `play()`; jika promise ditolak (autoplay diblokir browser), tampilkan tombol **Putar** sebagai fallback.
- Tombol putar ulang selalu tersedia dan tidak dibatasi.
- Tidak perlu state hitungan pemutaran.

### 7.1 Efek Suara (ADR-0017–0024)

- Berkas audio pendek dibundel di repo (dibuat sendiri, bebas lisensi, masing-masing sekitar ≤ 15 KB); diputar lewat `HTMLAudioElement` seperti Klip Suara; tanpa sintesis Web Audio.
- Pemicu: jawaban benar/salah di Tantangan, aksen bonus saat bonus Rentetan (3/6/9), bunyi penutup saat layar Hasil tampil, dan aksen perayaan saat Skor Terbaik baru. Beranda tanpa Efek Suara.
- Volume tetap sedang (sekitar 0,6–0,7), tidak lebih keras dari Klip Suara; durasi singkat; tanpa toggle bisu; tidak bergantung pada `prefers-reduced-motion`.
- Pra-muat aset; panggil `play()` saat aksi pemain; kegagalan pemutaran diabaikan diam-diam dan tidak menunda umpan balik visual.
- Verifikasi output build dan CI mencakup berkas Efek Suara (jumlah dan ukuran ≤ ~15 KB) — terverifikasi di commit `a376c64`: 5 klip SFX dirujuk ada di `dist/client/audio/sfx`, masing-masing ≤ 15.360 byte, jumlah cocok.

## 8. UI & Internasionalisasi

- **Tailwind CSS** dengan token warna cerah, sudut membulat, tipografi rounded, dan kartu besar; ikon/emoji bertema suara.
- Mobile-first: target sentuh nyaman, tata letak satu kolom di HP.
- Animasi ringan saat benar/salah; hormati `prefers-reduced-motion`.
- **Bilingual ID/EN**: seluruh copy lewat kamus terpusat, default `id`, toggle bahasa di UI; label Kategori, Level (Mudah/Sedang/Sulit — Easy/Medium/Hard), dan opsi jawaban memakai `Record<Locale, string>` / peta label terpusat. ([ADR-0011](./docs/adr/0011-ui-bilingual-id-en.md), [ADR-0033](./docs/adr/0033-label-level-dua-bahasa.md))
- Pemilih Level Beranda: tiga tombol teks polos (Mudah · Sedang · Sulit) memakai gaya tombol terpilih yang sudah ada, tanpa ikon/warna khusus per Level; chip Level di layar Hasil memakai gaya chip yang ada. ([ADR-0031](./docs/adr/0031-pemilih-level-tiga-tombol-di-beranda.md), [ADR-0032](./docs/adr/0032-level-di-layar-hasil-dan-main-tantangan-baru.md))
- Kontras teks, fokus keyboard, dan atribut ARIA pada tombol audio serta grup opsi jawaban.

## 9. Hosting & Deployment (Cloudflare Pages)

| Setting | Nilai |
|---------|-------|
| Project Cloudflare Pages | `what-sound-is-this` |
| Production URL | `https://what-sound-is-this.pages.dev` |
| Preview alias | `https://preview.what-sound-is-this.pages.dev` |
| Production branch | `main` |
| Build command | `bun run build` |
| Output directory | `dist/client/` — berisi `index.html`, `assets/`, `audio/`, `fonts/`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `robots.txt` (jangan pakai `dist/server/`) |
| SPA fallback | Bawaan Cloudflare Pages ke `/index.html`; tidak ada `_redirects`, `_shell.html`, maupun `404.html` di output |
| Deploy command (production, direct upload) | `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --force` |
| Environment build | `VITE_CF_BEACON_TOKEN` (token situs publik, boleh ada di bundle klien); tidak ada secret lain |

- Cloudflare Pages menyajikan aset statis dari folder output; rute non-aset yang tidak cocok dengan file apa pun dilayani `/index.html` secara otomatis selama tidak ada `404.html` di root output.
- **Jangan** menambahkan `_redirects` catch-all ke shell: aturan `/* /_shell.html 200` menyebabkan redirect loop karena Pages membuang akhiran `.html` (308 ke `/_shell`). Lihat [ADR-0010](./docs/adr/0010-hosting-cloudflare-pages.md).
- Preview deployment per branch tersedia di Cloudflare Pages; produksi di-deploy dari `main` (deploy production terakhir: commit `4a59d07`).
- Build CI (`.github/workflows/ci.yml`) tidak mengisi `VITE_CF_BEACON_TOKEN`, jadi artefak CI tidak memuat beacon. Build deploy mengisi env tersebut sehingga `dist/client/index.html` memuat beacon.
- Jangan menambahkan preset server Nitro/Bun; aplikasi murni statis.
- Terverifikasi di production: `/`, `/tantangan`, `/hasil` (refresh) merespons 200; `/hasil` tanpa sesi di-redirect di sisi SPA ke `/`; audio, font, manifest, dan robots.txt 200.

## 10. Analytics

- Beacon **Cloudflare Web Analytics** (`https://static.cloudflareinsights.com/beacon.min.js`) disuntik di `src/routes/__root.tsx` **hanya bila** env build `VITE_CF_BEACON_TOKEN` terisi (string tidak kosong). Dev/test tanpa env tidak memasang beacon; ada E2E yang memverifikasi ini.
- Site token publik: `16823ed084d1408cbc79340707b022ad` (host `what-sound-is-this.pages.dev`, `auto_install: false` di dashboard Cloudflare). Token ini memang publik dan aman berada di HTML; tetap jangan pernah menaruh secret Cloudflare di repo.
- Terverifikasi di production: beacon terpanggil, 0 cookie, tanpa data pribadi, tanpa console error.
- Tidak ada cookie, ID pengguna, atau event kustom per pemain; tidak perlu cookie banner.

## 11. Testing & CI

### Unit test — Bun Test (`bun run test` → `bun test src/`)

- 71 test di 8 file (`scoring`, `challenge`, `storage`, `i18n`, `session`, `clips`, `smoke`, `sfx`).
- Perhitungan Skor: benar +1, bonus pada Rentetan 3/6/9, reset saat salah, Skor maksimum 13.
- Pemilihan Tantangan: 10 Klip unik, tidak ada duplikat, 4 opsi per Ronde, 3 Pengecoh dari Kategori dan bahasa yang sama.
- Penyimpanan lokal: Skor Terbaik hanya naik, locale default `id` dan persist.
- Setelah Level diimplementasikan (PLAN §11), unit test ditambah: pemilihan 10 klip satu Level tanpa duplikat, Pengecoh selalu Kategori × Level sama, validasi katalog per Level / per Kategori × Level, storage rekor per Level + migrasi ke Mudah, persistensi preferensi Level, label Level dua bahasa.

### E2E — Playwright (`bun run test:e2e`)

- `playwright.config.ts` mendefinisikan tiga project dengan `browserName` eksplisit: `chromium`, `firefox`, `webkit` (viewport mobile 390×844, `hasTouch`). Firefox di macOS memakai `CFFIXED_USER_HOME` sementara; di Linux tidak.
- 19 test (`e2e/smoke.spec.ts` 2 + `e2e/features.spec.ts` 12 + `e2e/sfx.spec.ts` 5) × 3 browser = 57 test: alur Tantangan penuh, bilingual, putar ulang, fallback autoplay, refresh, storage diblokir, reduced motion, tanpa horizontal scroll/layout shift, keyboard/ARIA/kontras, tidak ada beacon tanpa `VITE_CF_BEACON_TOKEN`, dan Efek Suara (Beranda tanpa SFX, pemetaan benar/salah/bonus/Hasil, volume, idempotensi, back/forward tidak mengulang).

### CI — GitHub Actions (`.github/workflows/ci.yml`)

Pipeline pada pull request dan push ke `main` (job `verify`, Ubuntu, timeout 25 menit):

1. Setup Bun `1.4.4`
2. `bun install --frozen-lockfile`
3. Typecheck (`bun run typecheck`)
4. Lint (`bun run lint`, Biome)
5. Unit test (`bun run test`)
6. Install browser Playwright (`chromium firefox webkit`) + mulai PulseAudio null sink (`virtual_speaker`) agar audio Firefox headless tidak gagal
7. E2E (`bun run test:e2e`); saat gagal, ringkasan error ditulis ke anotasi dan artefak (`playwright-report/`, `test-results/`, `e2e.log`) diunggah
8. `bun run build`
9. Verifikasi output build: `dist/client/index.html` ada; tidak ada `_shell.html`, `_redirects`, `404.html`; 40 file audio `.mp3` masing-masing ≤ 150 KB; 5 klip SFX yang dirujuk `src/lib/sfx.ts` ada di `dist/client/audio/sfx`, masing-masing ≤ 15.360 byte, jumlah berkas `.mp3` di folder itu cocok; `fonts/baloo-2-latin-var.woff2` dan `fonts/nunito-latin-var.woff2` ada

### Performa & aksesibilitas

- Lighthouse mobile production: **100/100/100/100** untuk Beranda dan Tantangan; Hasil diukur via user flow.
- Catatan: kategori Lighthouse `agentic-browsing` tidak diminta dan tidak diukur.
- Audit aksesibilitas otomatis, E2E semua layar, dan target Lighthouse ≥ 95 awalnya di luar MVP; E2E kini mencakup semua layar dan aksesibilitas dasar.

### Font

- Font di-self-host di `public/fonts/`: `baloo-2-latin-var.woff2` (Baloo 2, weight 500–800) dan `nunito-latin-var.woff2` (Nunito, weight 400–800), masing-masing dengan lisensi OFL (`OFL-Baloo2.txt`, `OFL-Nunito.txt`). Tidak ada request ke Google Fonts.
- `@font-face` di `src/styles.css` memakai `font-display: optional`; kedua font di-preload di `src/routes/__root.tsx`. CLS 0.

### PWA-lite

- `public/manifest.webmanifest` (display `standalone`, ikon 192 & 512), `public/icon-192.png`, `public/icon-512.png`, `public/robots.txt`. Tanpa service worker/offline.

## 12. Perintah Pengembangan

| Perintah | Fungsi |
|----------|--------|
| `bun install` | Pasang dependensi |
| `bun run dev` | Menjalankan dev server Vite di port 3000 |
| `bun run build` | Build SPA statis (menghasilkan `dist/client/index.html`) |
| `bun run preview` | Preview build Vite |
| `bun run typecheck` | Typecheck (`tsc --noEmit`) |
| `bun run lint` | Lint Biome |
| `bun run test` | Unit test Bun Test (`bun test src/`) |
| `bun run test:e2e` | E2E Playwright (Chromium, Firefox, WebKit) |
| `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --force` | Deploy production (direct upload) |

## 13. Struktur Folder

```
what-sound-is-this/
├─ PRD.md
├─ TECHSTACK.md
├─ PLAN.md
├─ GLOSSARY.md
├─ docs/
│  ├─ grill-ledger.md
│  └─ adr/
├─ e2e/                      # smoke.spec.ts, features.spec.ts, sfx.spec.ts, fixtures, helpers
├─ public/
│  ├─ audio/                 # 40 Klip Suara saat ini (≤ 150 KB; target 72 setelah Level) + sfx/ 5 Efek Suara pendek (≤ 15 KB per bunyi, CC0 1.0)
│  ├─ fonts/                 # font variable + lisensi OFL
│  ├─ icon-192.png, icon-512.png
│  ├─ manifest.webmanifest
│  └─ robots.txt
├─ src/
│  ├─ routes/                # __root, index (Beranda), tantangan, hasil
│  ├─ data/clips.ts          # metadata Klip Suara & Kategori
│  ├─ lib/                   # challenge, scoring, storage, i18n, session, sfx, hooks
│  ├─ state/                 # GameProvider
│  └─ components/
├─ scripts/generate-sfx.py   # sintesis aset SFX (Python stdlib + ffmpeg libmp3lame)
├─ .github/workflows/ci.yml
├─ vite.config.ts
└─ playwright.config.ts
```

## 14. Detail Teknis Terverifikasi & Catatan Tersisa

Terverifikasi (M1–M6):
- Output directory final build SPA: `dist/client/` berisi `index.html` (shell SPA), `assets/`, `audio/` (40 mp3), `fonts/`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `robots.txt`; tanpa `_shell.html`, `_redirects`, `404.html`. `dist/server/` adalah artefak TanStack Start yang tidak dipakai Cloudflare Pages.
- Tool lint/format: Biome (`biome.json`); TanStack Start 1.170.3 + React 19 + Vite 8 + Tailwind CSS v4 + TypeScript 6; Playwright 1.66 (`@playwright/test` ^1.57.0 di `package.json`).
- Unit test dijalankan lewat `bun run test` (`bun test src/`) agar file Playwright di `e2e/` tidak ikut ter-scan.
- Production live di `https://what-sound-is-this.pages.dev` (M6 commit `4a59d07`): deep link refresh 200, audio 200, beacon jalan, 0 cookie, tanpa error console.
- Kunci localStorage: `wsit.bestScore` dan `wsit.locale` (D5).

Terverifikasi (Efek Suara, commit `a376c64`):
- Implementasi commit `a376c64` ("feat: add feedback sound effects for answers and results"), di-push ke `main`; spesifikasi di commit `48c686c` (ADR-0017–0024, PRD §7.3/§8.3/FR-12, PLAN §10, TECHSTACK §7.1).
- Aset: `public/audio/sfx/{correct,wrong,bonus,result,new-best}.mp3` — MP3 mono 44,1 kHz 64 kbps, ukuran 5.059/5.268/5.059/7.358/8.194 byte, durasi 0,55–0,95 dtk, total 30.938 byte; disintesis `scripts/generate-sfx.py` (Python stdlib + ffmpeg libmp3lame); lisensi CC0 1.0; README di `public/audio/sfx/README.md`. Build `dist/client/audio/sfx` berisi 5 mp3 + README; 40 klip tetap.
- Kode: `src/lib/sfx.ts` (mapping murni `sfxForAnswer`/`sfxForResult`, `SFX_VOLUME = 0.65`, `preloadSfx`/`playSfx`/`playSfxList`, `playResultSfx` idempoten per objek `GameResult` via `WeakSet`), `src/lib/sfx.test.ts`, `src/state/game.tsx` (`answer()` mengembalikan `AnswerOutcome | null`; `nextRound()` mengembalikan `GameResult | null`), `src/routes/tantangan.tsx` (preload saat mount; SFX benar/salah/bonus sinkron di handler klik jawaban; SFX Hasil diputar sinkron di handler klik "Lihat Hasil" sebelum `navigate`), `src/routes/hasil.tsx` (effect memanggil `playResultSfx` sebagai safety net best-effort; back/forward dengan objek hasil sama sengaja tidak memutar ulang), `e2e/sfx.spec.ts` (5 test × 3 browser), `e2e/helpers.ts`, `.github/workflows/ci.yml`.
- Test: `bun run test` → 71 pass, 0 fail, 8 file (sebelumnya 58/7); E2E → 19 test × 3 browser = 57 passed (sebelumnya 14 × 3 = 42); typecheck & lint lulus (38 file); build lulus.
- Lighthouse mobile (build vite preview): Beranda 100/100/100/100, Tantangan 100/100/100/100; Hasil via user flow, tanpa perubahan layout/UI.
- Review: Senku CHANGES REQUESTED (SFX Hasil di `useEffect` rawan diblokir iOS Safari) → diperbaiki jadi sinkron di gestur klik + idempoten → Senku APPROVE.
- Deploy production dari commit `a376c64` (build dengan `VITE_CF_BEACON_TOKEN`, `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --commit-dirty=true --force`): production live `https://what-sound-is-this.pages.dev`; preview alias masih deployment sebelumnya.
- Uji asap production (Chromium mobile 390×844, RNG deterministik): Beranda tanpa request/play SFX; Tantangan preload 5 aset; 10 jawaban salah → `wrong.mp3` tiap Ronde; 10 jawaban benar → `correct.mp3` (Ronde 1,2,4,5,7,8,10) dan `correct`+`bonus` (Ronde 3,6,9); Hasil skor 13 + Skor Terbaik baru → `result.mp3` + `new-best.mp3`, play tercatat saat path masih `/tantangan`, volume 0.65, `currentTime` 0; toggle bahasa di Hasil tidak menambah play; beacon terpanggil (6 request); 0 cookie; tanpa console/page error. Aset SFX production 200 `audio/mpeg` ukuran sesuai; `/`, `/tantangan`, `/hasil` 200; beacon ada di HTML.

Spesifikasi terkunci (Level Klip Suara, Q25–Q33 — **belum diimplementasikan**):
- Sumber keputusan: [ADR-0025](./docs/adr/0025-level-klip-suara-dikurasi-manual.md)–[ADR-0033](./docs/adr/0033-label-level-dua-bahasa.md), [PRD §6–§9, FR-13](./PRD.md), [PLAN §11](./PLAN.md).
- Data: `Clip.level: 'mudah' | 'sedang' | 'sulit'`; target 72 klip (24 per Level, 6 per Kategori × Level); 40 klip lama diberi Level saat kurasi; 32 klip baru dari Wikimedia Commons CC0/public domain, `source` + `license` dicatat per klip.
- Logika: `createChallenge(clips, level, rng)` memilih 10 klip unik dari Level itu lintas Kategori; Pengecoh dari `categoryId` + `level` yang sama; Skor, Rentetan, bonus, dan panjang Tantangan 10 Ronde tidak berubah.
- Storage: rekor terpisah per Level; `wsit.bestScore` lama dimigrasikan menjadi rekor Mudah; preferensi Level (default `mudah`) diingat di perangkat.
- UI: pemilih tiga tombol Level di Beranda (label dua bahasa), Beranda menampilkan Skor Terbaik Level terpilih, chip Level di layar Hasil, "Main Tantangan Baru" mempertahankan Level.
- Rencana verifikasi: unit test (pemilihan per Level, Pengecoh Kategori × Level, validasi katalog, storage/migrasi, preferensi Level, label bilingual), E2E (pemilih Level, Tantangan per Level, rekor terpisah, chip Level, Main Tantangan Baru), CI cek 72 klip `.mp3` ≤ 150 KB, Lighthouse mobile tetap ≥ 90.
- Catatan: angka test di §11 (71 unit / 8 file; 19 E2E × 3 = 57) adalah kondisi kode saat ini, sebelum perubahan Level.

Catatan minor yang tersisa:
- Belum diuji di perangkat fisik iOS Safari / Android Chrome; E2E memakai emulasi Playwright (Chromium, Firefox, WebKit). Untuk Efek Suara: SFX Hasil sudah dipindah sinkron ke gestur klik "Lihat Hasil" sebagai mitigasi autoplay iOS, tetapi QA perangkat fisik tetap belum dilakukan.
- Preview alias `https://preview.what-sound-is-this.pages.dev` masih menunjuk deployment sebelum `a376c64`.
- Kategori Lighthouse `agentic-browsing` tidak diminta dan tidak diukur.
- `auto_install: false` adalah setelan dashboard Cloudflare, tidak bisa diverifikasi dari repo.
- 40 Klip Suara saat ini belum ber-Level dan 32 klip baru belum dikurasi; seluruh perubahan Level (PLAN §11) masih berupa spesifikasi.

## 15. Referensi Keputusan

- Stack & SPA: [ADR-0009](./docs/adr/0009-stack-bun-tanstack-start-spa.md)
- Hosting: [ADR-0010](./docs/adr/0010-hosting-cloudflare-pages.md)
- Tanpa akun & lokal: [ADR-0008](./docs/adr/0008-tanpa-akun-skor-terbaik-lokal.md)
- Bilingual: [ADR-0011](./docs/adr/0011-ui-bilingual-id-en.md)
- Audio: [ADR-0012](./docs/adr/0012-autoplay-putar-ulang-bebas.md)
- Konten: [ADR-0005](./docs/adr/0005-klip-suara-kurasi-manual.md), [ADR-0013](./docs/adr/0013-tantangan-acak-campur-semua-kategori.md)
- Skor: [ADR-0006](./docs/adr/0006-tantangan-10-ronde-tanpa-timer.md), [ADR-0007](./docs/adr/0007-skor-dengan-bonus-rentetan.md)
- Visual: [ADR-0014](./docs/adr/0014-visual-playful-colorful.md)
- Analytics & non-fungsional: [ADR-0015](./docs/adr/0015-analytics-cloudflare-tanpa-cookie.md), [ADR-0016](./docs/adr/0016-constraint-nonfungsional-baseline.md)
- Efek Suara: [ADR-0017](./docs/adr/0017-efek-suara-umpan-balik.md)–[ADR-0024](./docs/adr/0024-volume-dan-durasi-efek-suara.md)
- Level Klip Suara: [ADR-0025](./docs/adr/0025-level-klip-suara-dikurasi-manual.md)–[ADR-0033](./docs/adr/0033-label-level-dua-bahasa.md)
