# TECHSTACK — What Sound Is This

**Status:** Draft terkunci dari wawancara grill-with-docs (Q1–Q16)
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
| Hosting | **Cloudflare Pages** | Aset statis di CDN, rewrite SPA via `_redirects` ([ADR-0010](./docs/adr/0010-hosting-cloudflare-pages.md)) |
| Analytics | **Cloudflare Web Analytics** | Pageview agregat tanpa cookie ([ADR-0015](./docs/adr/0015-analytics-cloudflare-tanpa-cookie.md)) |
| Penyimpanan | **localStorage** | Hanya Skor Terbaik dan preferensi bahasa; tanpa database ([ADR-0008](./docs/adr/0008-tanpa-akun-skor-terbaik-lokal.md), [ADR-0011](./docs/adr/0011-ui-bilingual-id-en.md)) |
| Test | **Bun Test** + **Playwright** | Unit test logika Skor/pemilihan Ronde + 1 smoke test alur Tantangan penuh ([ADR-0016](./docs/adr/0016-constraint-nonfungsional-baseline.md)) |
| CI | **GitHub Actions** | Menjalankan typecheck, lint, test, build sebelum deploy |

Tidak ada: backend API, database, auth, server functions, SSR produksi, payment, atau layanan suara pihak ketiga.

## 2. Arsitektur

```
Browser (mobile-first)
  └─ SPA statis di Cloudflare Pages
       ├─ UI React (TanStack Start/Router mode SPA) + Tailwind CSS
       ├─ Modul data Klip Suara + file audio (aset build statis)
       ├─ Logika permainan di klien (pemilihan Ronde, Skor, Rentetan)
       ├─ localStorage: Skor Terbaik + preferensi bahasa
       └─ Cloudflare Web Analytics beacon (tanpa cookie)
```

- Seluruh logika permainan berjalan di klien; tidak ada panggilan jaringan ke backend saat bermain.
- Aset audio dan metadata disajikan dari domain yang sama.
- Hasil build adalah situs statis dengan shell `/_shell.html`; semua rute non-aset di-rewrite ke shell tersebut.

## 3. TanStack Start Mode SPA

Aktifkan mode SPA di `vite.config.ts`:

```ts
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tanstackStart({
      spa: {
        enabled: true,
      },
    }),
  ],
})
```

- Build SPA menghasilkan shell statis `/_shell.html` (prerender root route).
- Tidak ada server function atau server route; jangan menambahkan `nitro`/adapter server.
- Jika perlu mematikan SSR secara eksplisit untuk route, gunakan `defaultSsr: false` di `src/start.ts`.
- Rute aplikasi diatur dengan file-based routing TanStack Router: layar awal, layar Tantangan, layar hasil.

## 4. Data & Konten

- **Metadata Klip Suara** disimpan sebagai modul TypeScript/JSON yang di-import saat build (tanpa fetch runtime):

```ts
export type Locale = 'id' | 'en'

export interface Category {
  id: string
  name: Record<Locale, string>
}

export interface Clip {
  id: string
  categoryId: string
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

- **Aturan konten** (dari [ADR-0005](./docs/adr/0005-klip-suara-kurasi-manual.md), [ADR-0004](./docs/adr/0004-tebakan-pilihan-ganda.md), [ADR-0013](./docs/adr/0013-tantangan-acak-campur-semua-kategori.md)):
  - 30–50 `Clip`, 4 `Category` (hewan, alat, alam, kendaraan).
  - Setiap Kategori minimal punya 4 jawaban berbeda agar 3 Pengecoh selalu tersedia.
  - Setiap Tantangan: 10 `Clip` berbeda, dipilih acak lintas Kategori; urutan diacak.
  - Pengecoh diambil acak dari jawaban lain di `categoryId` yang sama, dalam bahasa aktif.
- **File audio** disimpan di folder publik (mis. `public/audio/<id>.mp3`), terkompresi sekitar ≤ 150 KB per klip.
- Tidak ada unggahan pengguna, API katalog, atau database.

## 5. State & Penyimpanan Lokal

| Data | Lokasi | Aturan |
|------|--------|--------|
| Tantangan berjalan (`rounds`, `score`, `streak`, `currentRoundIndex`) | State React di memori | Hilang saat halaman ditutup; tidak dikirim ke mana pun |
| Skor Terbaik | `localStorage` | Integer 0–13; diperbarui hanya jika Skor akhir lebih tinggi |
| Preferensi bahasa | `localStorage` | `'id'` (default) atau `'en'`; dibaca saat aplikasi dimuat |

- Nama key penyimpanan belum ditetapkan; usulan: `wsit.bestScore` dan `wsit.locale`.
- Bungkus akses `localStorage` dengan try/catch agar aplikasi tetap berjalan bila storage diblokir browser.

## 6. Logika Permainan (Modul Murni)

Pisahkan logika berikut sebagai fungsi murni agar mudah diuji dengan Bun Test:

| Modul | Tanggung jawab |
|-------|----------------|
| `challenge.ts` | Memilih 10 `Clip` unik secara acak, mengacak urutan, membentuk 4 opsi per Ronde |
| `scoring.ts` | Menambah poin +1 saat benar, +1 bonus saat Rentetan mencapai 3, reset Rentetan saat salah, Skor maks 13 |
| `storage.ts` | Baca/tulis Skor Terbaik dan locale dengan aman |
| `i18n.ts` | Kamus string UI `id`/`en` terpusat untuk semua teks dan label |

## 7. Audio

- Gunakan `HTMLAudioElement` di klien.
- Saat Ronde tampil, panggil `play()`; jika promise ditolak (autoplay diblokir browser), tampilkan tombol **Putar** sebagai fallback.
- Tombol putar ulang selalu tersedia dan tidak dibatasi.
- Tidak perlu state hitungan pemutaran.

## 8. UI & Internasionalisasi

- **Tailwind CSS** dengan token warna cerah, sudut membulat, tipografi rounded, dan kartu besar; ikon/emoji bertema suara.
- Mobile-first: target sentuh nyaman, tata letak satu kolom di HP.
- Animasi ringan saat benar/salah; hormati `prefers-reduced-motion`.
- **Bilingual ID/EN**: seluruh copy lewat kamus terpusat, default `id`, toggle bahasa di UI; label Kategori dan opsi jawaban memakai `Record<Locale, string>`.
- Kontras teks, fokus keyboard, dan atribut ARIA pada tombol audio serta grup opsi jawaban.

## 9. Hosting & Deployment (Cloudflare Pages)

| Setting | Nilai |
|---------|-------|
| Build command | `bun run build` |
| Output directory | `dist/client/` — terverifikasi M1: berisi `_shell.html`, `_redirects`, dan `assets/` (jangan pakai `dist/server/`) |
| Rewrite SPA | File `_redirects` di folder output: `/* /_shell.html 200` |
| Environment | Hanya nilai publik (mis. token situs Cloudflare Web Analytics); tidak ada secret di bundle klien |

- Cloudflare Pages menyajikan aset statis dari folder output lalu me-rewrite 404 non-aset ke `/_shell.html` sesuai aturan `_redirects`.
- Preview deployment per branch dapat dipakai untuk review PR; produksi di-deploy dari `main`.
- Jangan menambahkan preset server Nitro/Bun; aplikasi murni statis.

## 10. Analytics

- Pasang beacon **Cloudflare Web Analytics** di dokumen shell (root route), token site dari konfigurasi build publik.
- Tidak ada cookie, ID pengguna, atau event kustom per pemain; tidak perlu cookie banner.

## 11. Testing & CI

### Unit test — Bun Test (`bun test`)

- Perhitungan Skor: benar +1, bonus pada Rentetan 3/6/9, reset saat salah, Skor maksimum 13.
- Pemilihan Tantangan: 10 Klip unik, tidak ada duplikat, 4 opsi per Ronde, 3 Pengecoh dari Kategori dan bahasa yang sama.
- Penyimpanan lokal: Skor Terbaik hanya naik, locale default `id` dan persist.

### Smoke test E2E — Playwright

- Satu skenario: buka layar awal → mulai Tantangan → jawab 10 Ronde → lihat Skor akhir → Skor Terbaik tersimpan → mulai Tantangan baru.
- Jalankan pada viewport mobile.

### CI — GitHub Actions

Pipeline pada pull request dan push ke `main`:

1. `bun install --frozen-lockfile`
2. Typecheck (`tsc --noEmit`)
3. Lint (tool mengikuti scaffold; belum dikunci)
4. `bun test`
5. Smoke test Playwright
6. `bun run build`

### Performa & aksesibilitas

- Lighthouse mobile ≥ 90 dicek sebelum rilis (manual atau tool CI yang dipilih saat implementasi).
- Audit aksesibilitas otomatis, E2E semua layar, dan target Lighthouse ≥ 95 tidak diwajibkan di MVP.

## 12. Perintah Pengembangan

| Perintah | Fungsi |
|----------|--------|
| `bun install` | Pasang dependensi |
| `bun run dev` | Menjalankan dev server Vite |
| `bun run build` | Build SPA statis (menghasilkan `_shell.html`) |
| `bun test` | Menjalankan unit test Bun Test |
| `bunx playwright test` | Menjalankan smoke test Playwright |

## 13. Struktur Folder (Usulan, Bukan Keputusan Terkunci)

```
what-sound-is-this/
├─ PRD.md
├─ TECHSTACK.md
├─ GLOSSARY.md
├─ docs/
│  ├─ grill-ledger.md
│  └─ adr/
├─ public/
│  ├─ _redirects
│  └─ audio/                 # Klip Suara terkompresi
├─ src/
│  ├─ routes/                # layar awal, Tantangan, hasil
│  ├─ data/clips.ts          # metadata Klip Suara & Kategori
│  ├─ lib/                   # challenge, scoring, storage, i18n
│  └─ components/
├─ tests/                    # Bun Test + Playwright smoke
└─ .github/workflows/ci.yml
```

## 14. Detail Teknis yang Sudah Diverifikasi (M1) & Belum Dikunci

Sudah terverifikasi saat scaffolding M1:
- Output directory final build SPA: `dist/client/` (berisi `_shell.html`, `_redirects`, `assets/`); `dist/server/` adalah artefak TanStack Start yang tidak dipakai Cloudflare Pages.
- Tool lint/format: Biome (`biome.json`); TanStack Start 1.170.3 + React 19 + Vite 8 + Tailwind CSS v4 + TypeScript 6.
- Unit test dijalankan lewat `bun run test` (`bun test src/`) agar file Playwright di `e2e/` tidak ikut ter-scan.

Belum dikunci:
- Library komponen/ikon (usulan D7: komponen Tailwind sendiri + Lucide).
- Nama key localStorage dan skema file metadata final.
- Tool audit Lighthouse di CI (jika diotomatiskan).
- Sumber dan daftar final 30–50 Klip Suara.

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
