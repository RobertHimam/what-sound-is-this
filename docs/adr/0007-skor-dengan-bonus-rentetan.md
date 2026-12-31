# Skor dengan bonus Rentetan

Setiap Tebakan benar bernilai 1 poin, ditambah 1 poin bonus setiap kali Rentetan mencapai 3 Tebakan benar berturut-turut (Ronde ke-3, 6, dan 9). Tebakan salah mereset Rentetan ke 0. Umpan balik benar/salah beserta jawaban yang benar tetap tampil instan di tiap Ronde. Dengan 10 Ronde, Skor maksimum satu Tantangan adalah 13.

## Konsekuensi

- Perhitungan Skor butuh state Rentetan yang hanya hidup selama satu Tantangan.
- Skor akhir adalah jumlah poin Ronde + bonus Rentetan, ditampilkan bersama ringkasan benar/salah di akhir Tantangan.
