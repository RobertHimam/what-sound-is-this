# Klip Suara dikurasi manual dan dibundel di repo

MVP memakai 30–50 Klip Suara berlisensi bebas (CC0/public domain) yang dikurasi manual dan disimpan sebagai file statis di repo, dikelompokkan per Kategori (hewan, alat, alam, kendaraan). Tidak ada unggahan pengguna maupun impor katalog dari API pihak ketiga, sehingga tidak perlu moderasi atau biaya layanan suara.

## Konsekuensi

- Setiap Klip Suara punya metadata: label jawaban benar, Kategori, sumber/lisensi, dan file audio di repo.
- Menambah Klip Suara berarti lewat review manual dan commit.

## Revisi (Level Klip Suara)

Jumlah koleksi diperluas menjadi **72 Klip Suara** (24 per Level, 6 per Kategori × Level) di [ADR-0029](./0029-koleksi-72-klip-tiga-level.md); 32 klip baru tetap CC0/public domain dari Wikimedia Commons ([ADR-0030](./0030-sumber-32-klip-baru-wikimedia-commons.md)); setiap `Clip` kini membawa `level` hasil kurasi manual ([ADR-0025](./0025-level-klip-suara-dikurasi-manual.md)). Prinsip kurasi manual dan pembundelan di repo tidak berubah.
