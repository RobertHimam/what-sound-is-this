# Pengecoh diambil dari Kategori dan Level yang sama

Dalam Tantangan ber-Level, ketiga Pengecoh setiap Ronde harus berasal dari Kategori yang sama (ADR-0004) dan Level yang sama dengan jawaban benar. Dengan begitu semua opsi dalam satu Ronde setara tingkat kesulitannya, sehingga Tantangan Mudah tidak diisi pengecoh Sulit yang membingungkan dan Tantangan Sulit tidak bocor oleh pengecoh Mudah yang terlalu mudah dikenali. Alternatif yang ditolak: Pengecoh lintas Level dalam Kategori yang sama (lebih longgar secara data, tetapi merusak janji konsistensi Level), dan Pengecoh lintas Kategori (melanggar ADR-0004).

## Konsekuensi

- Setiap kombinasi Kategori × Level harus punya minimal 4 label jawaban unik per locale (id dan en) agar 3 Pengecoh selalu tersedia tanpa label ganda; validasi katalog memeriksa ini per Kategori × Level, bukan per Kategori saja.
- Katalog wajib memuat keempat Kategori di setiap Level.
- Pengecoh tetap dipilih acak dari Kategori × Level yang sama dan tidak pernah memuat Klip Suara yang sedang menjadi jawaban benar.
