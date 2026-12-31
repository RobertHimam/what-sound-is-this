# Constraint non-fungsional & tooling baseline

MVP memakai baseline sehat: target browser modern (2 versi terakhir Chrome, Safari, Firefox, Edge), mobile-first, skor mobile Lighthouse ≥ 90, aksesibilitas dasar (kontras, fokus keyboard, ARIA, `prefers-reduced-motion`), dan Klip Suara terkompresi sekitar ≤ 150 KB per klip. Logika Skor dan pemilihan Ronde diuji dengan Bun Test; alur Tantangan penuh diuji dengan satu smoke test Playwright. CI GitHub Actions menjalankan typecheck, lint, test, dan build.

## Konsekuensi

- Setiap PR harus lolos CI sebelum deploy ke Cloudflare Pages.
- Audit aksesibilitas otomatis, E2E untuk semua layar, dan target Lighthouse ≥ 95 tidak diwajibkan di MVP.
