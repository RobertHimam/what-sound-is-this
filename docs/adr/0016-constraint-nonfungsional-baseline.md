# Constraint non-fungsional & tooling baseline

MVP memakai baseline sehat: target browser modern (2 versi terakhir Chrome, Safari, Firefox, Edge), mobile-first, skor mobile Lighthouse ≥ 90, aksesibilitas dasar (kontras, fokus keyboard, ARIA, `prefers-reduced-motion`), dan Klip Suara terkompresi sekitar ≤ 150 KB per klip. Logika Skor dan pemilihan Ronde diuji dengan Bun Test; alur Tantangan penuh diuji dengan satu smoke test Playwright. CI GitHub Actions menjalankan typecheck, lint, test, dan build.

## Konsekuensi

- Setiap PR harus lolos CI sebelum deploy ke Cloudflare Pages.
- Audit aksesibilitas otomatis, E2E untuk semua layar, dan target Lighthouse ≥ 95 tidak diwajibkan di MVP.

## Revisi (M6)

- E2E Playwright mencakup semua layar: 14 test × 3 browser (Chromium, Firefox, WebKit) = 42 test; unit test Bun Test 58 test di 7 file.
- CI (`ci.yml`) menjalankan typecheck, lint, unit test, E2E 3 browser, build, dan verifikasi output build.
- Lighthouse mobile production: 100/100/100/100 untuk Beranda & Tantangan; Hasil diukur via user flow. Kategori `agentic-browsing` tidak diminta.
- QA manual di perangkat fisik iOS Safari / Android Chrome belum dilakukan (hanya emulasi Playwright).
