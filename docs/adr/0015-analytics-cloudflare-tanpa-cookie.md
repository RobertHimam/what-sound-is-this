# Analytics agregat tanpa cookie via Cloudflare Web Analytics

MVP memakai Cloudflare Web Analytics untuk mengukur pageview dan performa secara agregat. Tidak ada cookie, tidak ada ID pengguna, dan tidak ada event produk per pemain. Skrip analytics dimuat dari Cloudflare dan tidak mengganggu alur permainan.

## Konsekuensi

- Tidak perlu cookie banner.
- Metrik yang tersedia terbatas pada kunjungan dan Core Web Vitals; tidak ada funnel permainan tanpa menambah tool lain.
- Token situs Cloudflare Web Analytics diinjeksi saat build/deploy sebagai konfigurasi publik.
