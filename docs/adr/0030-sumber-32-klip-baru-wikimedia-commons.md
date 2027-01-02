# 32 Klip Suara baru diambil dari Wikimedia Commons (CC0/public domain)

32 Klip Suara tambahan untuk memenuhi koleksi 72 klip (ADR-0029) diambil dari Wikimedia Commons berlisensi CC0/public domain dan dikurasi manual, sama seperti 40 klip lama (ADR-0005). Setiap klip baru mencatat `source` (URL/berkas asal) dan `license` di `src/data/clips.ts`, lalu diunduh dan dikonversi ke MP3 mono sekitar 64 kbps dengan ukuran ≤ ~150 KB per klip. Alternatif yang ditolak: sumber bebas lain seperti Freesound CC0 (pengecekan lisensi per klip lebih rumit dan butuh akun/unduhan manual) dan suara sintetis buatan sendiri (tidak terasa seperti rekaman suara asli dan menyimpang dari arah kurasi).

## Konsekuensi

- Tidak ada perubahan lisensi atau kewajiban atribusi baru di aplikasi: tetap CC0/public domain, metadata `source` + `license` tercatat per klip untuk jejak audit.
- Kurasi 32 klip baru mengikuti alur yang sama dengan sebelumnya: seleksi manual, verifikasi lisensi CC0/public domain, konversi audio, lalu review dan commit.
- Klip yang lisensinya tidak dapat dipastikan CC0/public domain tidak dipakai; bila sumber di Wikimedia Commons tidak memadai untuk suatu Kategori × Level, kandidat dicari ulang di Commons sebelum mempertimbangkan sumber lain.
