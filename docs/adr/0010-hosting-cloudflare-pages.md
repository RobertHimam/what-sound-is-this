# Cloudflare Pages sebagai hosting statis

Aset statis hasil build (`bun run build`) di-deploy ke Cloudflare Pages. TanStack Start mode SPA mem-prerender root route menjadi shell SPA di `dist/client/index.html` (dikonfigurasi lewat `spa.prerender.outputPath: "/index.html"` di `vite.config.ts`). Cloudflare Pages otomatis melakukan fallback ke `/index.html` untuk rute yang tidak cocok dengan file apa pun, selama tidak ada `404.html` di root output. Build dan deploy berjalan dari lokal atau CI tanpa server runtime.

## Konsekuensi

- Tidak ada biaya server; hosting di CDN Cloudflare.
- Deep link SPA (mis. `/tantangan`, `/hasil`) dilayani `/index.html` oleh fallback bawaan Cloudflare Pages; tidak perlu aturan rewrite.
- Jangan menambahkan `404.html` di root output dan jangan menaruh `_redirects` yang menulis ulang ke shell — keduanya mematikan fallback otomatis.
- Jangan menaruh `_shell.html` di `public/`; shell SPA adalah `index.html`.
- Deploy production memakai direct upload: `wrangler pages deploy dist/client --project-name what-sound-is-this --branch main --force`.
- Preview deployment per branch tersedia di Cloudflare Pages.

## Revisi (M6, commit `4a59d07`)

Keputusan awal ADR ini (rewrite catch-all `_redirects`: `/* /_shell.html 200`) di-supersede. Aturan tersebut menyebabkan redirect loop: Cloudflare Pages membuang akhiran `.html` dari target rewrite sehingga `/_shell.html` di-redirect 308 ke `/_shell`, yang kembali cocok dengan aturan catch-all. Perbaikan final:

- Shell SPA ditulis sebagai `dist/client/index.html` (`spa.prerender.outputPath`).
- `public/_redirects` dan `_shell.html` dihapus; tidak ada `404.html` di root output.
- Fallback SPA mengandalkan perilaku bawaan Cloudflare Pages (sajikan `/index.html` untuk rute non-aset yang tidak cocok).
- Terverifikasi di production (`https://what-sound-is-this.pages.dev`): `/`, `/tantangan`, `/hasil` merespons 200; `/hasil` tanpa sesi di-redirect di sisi SPA ke `/`.

Detail operasional (token analytics, verifikasi build CI, preview alias) ada di [TECHSTACK.md](../../TECHSTACK.md) bagian 9–11.
