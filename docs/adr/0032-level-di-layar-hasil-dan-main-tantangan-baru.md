# Level ditampilkan di layar Hasil dan tombol "Main Tantangan Baru" mempertahankan Level

Layar Hasil menampilkan Level yang baru dimainkan sebagai chip/label (mis. "Sedang") di dekat Skor. Tombol "Main Tantangan Baru" langsung memulai Tantangan baru di Level yang sama tanpa kembali ke Beranda, sehingga pemain bisa mengulang level yang sama dalam satu ketukan; untuk mengganti Level, pemain memakai "Kembali ke Beranda". Alternatif yang ditolak: "Main Tantangan Baru" kembali ke Beranda dulu (menambah langkah bagi yang ingin mengulang Level sama) dan layar Hasil tanpa label Level (pemain tidak tahu sedang membandingkan rekor Level mana).

## Konsekuensi

- Layar Hasil menampilkan chip Level bersama Skor, jumlah benar, dan Skor Terbaik milik Level tersebut.
- "Main Tantangan Baru" mempertahankan Level dari `GameResult` dan langsung memulai Tantangan baru 10 Ronde di Level itu; pilihan Level tersimpan tetap sama saat kembali ke Beranda.
- Perbandingan rekor dan aksen "Skor Terbaik baru" tetap hanya terhadap rekor Level yang dimainkan (ADR-0028); pindah Level hanya lewat Beranda.
