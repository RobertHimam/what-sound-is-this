# Analytics agregat tanpa cookie via Cloudflare Web Analytics

MVP memakai Cloudflare Web Analytics untuk mengukur pageview dan performa secara agregat. Tidak ada cookie, tidak ada ID pengguna, dan tidak ada event produk per pemain. Skrip analytics dimuat dari Cloudflare dan tidak mengganggu alur permainan.

## Konsekuensi

- Tidak perlu cookie banner.
- Metrik yang tersedia terbatas pada kunjungan dan Core Web Vitals; tidak ada funnel permainan tanpa menambah tool lain.
- Token situs Cloudflare Web Analytics diinjeksi saat build/deploy sebagai konfigurasi publik.

## Revisi (M6)

- Beacon (`https://static.cloudflareinsights.com/beacon.min.js`) disuntik di `src/routes/__root.tsx` hanya bila env build `VITE_CF_BEACON_TOKEN` terisi; build tanpa env (dev/test/CI) tidak memuat beacon.
- Token situs publik yang dipakai di production: `16823ed084d1408cbc79340707b022ad` (host `what-sound-is-this.pages.dev`; `auto_install: false` di dashboard Cloudflare).
- Terverifikasi di production: beacon terpanggil, 0 cookie, tanpa data pribadi, tanpa console error.
