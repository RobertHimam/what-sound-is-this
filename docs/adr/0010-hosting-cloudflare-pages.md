# Cloudflare Pages sebagai hosting statis

Aset statis hasil build (`bun run build`) di-deploy ke Cloudflare Pages. Karena TanStack Start mode SPA menghasilkan `/_shell.html`, Cloudflare Pages dikonfigurasi dengan aturan rewrite catch-all di `_redirects` agar semua rute non-aset diarahkan ke shell tersebut. Build dan deploy berjalan dari CI atau lokal tanpa server runtime.

## Konsekuensi

- Tidak ada biaya server; hosting di CDN Cloudflare.
- `_redirects` wajib ada di folder output agar deep link tidak 404.
- Preview deployment per branch tersedia di Cloudflare Pages.
