# Level Klip Suara ditetapkan manual saat kurasi

Setiap Klip Suara diberi satu Level — Mudah, Sedang, atau Sulit — yang ditetapkan manual oleh kurator saat klip masuk ke Koleksi, berdasarkan seberapa instan sumber suaranya dikenali: Mudah untuk suara yang sangat umum dan langsung dikenali, Sedang untuk suara yang familiar tetapi butuh sedikit berpikir, dan Sulit untuk suara yang jarang atau ambigu. Level adalah metadata klip, bukan klasifikasi Kategori, bukan properti audio otomatis, dan bukan statistik pemain, sehingga tidak membutuhkan backend maupun data pemain. ([ADR-0005](./0005-klip-suara-kurasi-manual.md), [ADR-0016](./0016-constraint-nonfungsional-baseline.md))

## Konsekuensi

- `Clip` mendapat field `level` dengan nilai salah satu dari Mudah, Sedang, atau Sulit; validasi katalog menolak nilai yang kosong atau tidak dikenal.
- Setiap Level harus berisi cukup Klip Suara berbeda agar satu Tantangan 10 Ronde dapat dibentuk darinya; komposisi Ronde per Level ditentukan di ADR lanjutan.
- Menambah Klip Suara atau mengubah Level sebuah klip adalah perubahan metadata lewat review manual dan commit, seperti kurasi klip lainnya.
