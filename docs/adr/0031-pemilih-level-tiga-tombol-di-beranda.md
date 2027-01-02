# Pemilih Level tiga tombol di Beranda, pilihan diingat di perangkat

Layar awal menampilkan pemilih Level berupa deretan tiga tombol — Mudah · Sedang · Sulit — dengan **Mudah** sebagai bawaan awal. Pilihan Level terakhir disimpan di perangkat (localStorage, terpisah dari preferensi bahasa) sehingga kunjungan berikutnya langsung memakai Level yang sama. Beranda menampilkan Skor Terbaik milik Level yang sedang dipilih, dan satu tombol "Mulai" memulai Tantangan pada Level tersebut. Alternatif yang ditolak: layar pilih Level terpisah setelah klik "Mulai" (menambah satu langkah dan satu layar baru) dan pemilih tanpa mengingat pilihan (pemain Sulit harus memilih ulang setiap kali kembali ke Beranda).

## Konsekuensi

- Pemilih Level selalu terlihat di Beranda; tidak ada layar baru dan alur mulai tetap satu ketukan setelah Level dipilih.
- Preferensi Level disimpan di localStorage di perangkat, terpisah dari kunci bahasa (ADR-0011) dan Skor Terbaik per Level (ADR-0028); nilai tidak valid/kosong jatuh kembali ke Mudah.
- Beranda menampilkan Skor Terbaik Level terpilih; perubahan Level langsung memperbarui angka rekor yang tampil.
- Tombol "Mulai" memakai Level terpilih saat itu; Level tidak dapat diubah di tengah Tantangan.
