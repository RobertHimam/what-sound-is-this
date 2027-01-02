# Skor Terbaik disimpan terpisah per Level

Skor Terbaik dihitung dan disimpan sendiri-sendiri untuk setiap Level (Mudah, Sedang, Sulit), bukan satu angka global lintas Level. Layar awal menampilkan Skor Terbaik milik Level yang sedang dipilih, dan layar Hasil hanya membandingkan Skor akhir dengan rekor Level yang baru saja dimainkan; aksen "Skor Terbaik baru" hanya muncul bila rekor Level itu terlewati. Skor maksimum tetap 13 di semua Level. Alternatif yang ditolak: satu Skor Terbaik global (rekor Mudah 13 membuat rekor Sulit tidak pernah terasa baru), dan tabel semua rekor sekaligus di layar awal (menambah kepadatan UI tanpa kebutuhan yang jelas).

## Konsekuensi

- Storage di perangkat menyimpan tiga nilai Skor Terbaik, satu per Level; nilai lama dari era tanpa Level dimigrasikan menjadi rekor Level Mudah (Level bawaan) agar tidak hilang.
- `BestScore` menjadi milik pasangan Level + Skor, dan `GameResult` membawa `level` beserta `previousBest`/`bestScore` Level tersebut.
- Setiap Level tetap memakai rentang Skor 0–13 yang sama; tidak ada pengali Skor per Level.
