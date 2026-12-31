# Stack frontend: Bun + TanStack Start (SPA) + TypeScript + Tailwind CSS

Game dibangun sebagai SPA dengan Bun sebagai runtime, package manager, dan test runner; TanStack Start sebagai framework routing/UI dalam mode SPA (tanpa server runtime di produksi); TypeScript untuk seluruh kode; dan Tailwind CSS untuk styling. Aplikasi tetap statis dan tidak membutuhkan backend.

## Konsekuensi

- Hasil build berupa aset statis yang bisa di-host di CDN/hosting statis.
- Tidak ada SSR, server function, atau database di produksi.
- Semua data Klip Suara dan metadata dibundel sebagai aset build.
