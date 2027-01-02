# Label Level polos dua bahasa: Mudah/Sedang/Sulit — Easy/Medium/Hard

Ketiga Level ditampilkan sebagai label teks polos dua bahasa: **Mudah / Sedang / Sulit** dalam bahasa Indonesia dan **Easy / Medium / Hard** dalam bahasa Inggris. Label yang sama dipakai di pemilih Level Beranda, chip Level di layar Hasil, dan pesan validasi katalog — tanpa deskripsi tambahan, ikon, atau warna khusus per Level. Alternatif yang ditolak: label dengan deskripsi singkat di Beranda (menambah teks terjemahan dan kepadatan tata letak mobile) dan label dengan ikon/warna per Level (warna merah bisa terkesan "gagal" dan perlu kontras aksesibilitas ekstra).

## Konsekuensi

- Label Level mengikuti preferensi bahasa pemain (ADR-0011) dan memakai gaya label Kategori yang sudah ada.
- Tidak ada warna atau ikon khusus Level; penanda aktif pemilih Level memakai gaya tombol terpilih yang sudah dipakai UI.
- Nilai internal Level tetap `mudah` / `sedang` / `sulit` (tidak diterjemahkan) di data klip dan storage; hanya tampilan yang diterjemahkan.
