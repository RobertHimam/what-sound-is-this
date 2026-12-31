# Autoplay dengan putar ulang bebas

Saat Ronde tampil, Klip Suara langsung diputar otomatis. Pemain bebas menekan tombol putar ulang tanpa batas selama Ronde berlangsung. Jika browser memblokir autoplay (umum di mobile), UI menampilkan tombol "Putar" sebagai fallback; tidak ada penalti atau batas jumlah pemutaran.

## Konsekuensi

- Implementasi audio harus menangani penolakan `play()` promise dan menampilkan fallback tombol.
- Tidak perlu state hitungan pemutaran per Ronde.
