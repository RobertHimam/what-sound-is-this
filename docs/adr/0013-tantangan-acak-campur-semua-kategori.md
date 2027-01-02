# Tantangan memakai campuran acak semua Kategori

Setiap Tantangan mengambil 10 Klip Suara berbeda secara acak dari seluruh koleksi, tanpa memperhatikan Kategori, lalu mengacak urutannya. Tidak ada layar pemilihan mode atau Kategori di MVP. Pengecoh diambil acak dari jawaban lain di Kategori yang sama dengan Klip Suara tersebut.

## Konsekuensi

- Antar Tantangan, komposisi Kategori bisa berbeda-beda.
- Pemilihan harus memastikan tidak ada Klip Suara yang muncul dua kali dalam satu Tantangan dan 3 Pengecoh selalu tersedia.

## Revisi (Level Klip Suara)

Sejak [ADR-0026](./0026-tantangan-satu-level-penuh.md), pemilihan 10 Klip Suara acak lintas Kategori dilakukan **di dalam Level yang dipilih pemain** (satu Tantangan memakai satu Level penuh); layar awal kini memuat pemilih Level ([ADR-0031](./0031-pemilih-level-tiga-tombol-di-beranda.md)). Pengecoh tetap dari Kategori yang sama dan ditambah syarat Level yang sama ([ADR-0027](./0027-pengecoh-kategori-dan-level-sama.md)). Tidak ada mode pilih Kategori.
