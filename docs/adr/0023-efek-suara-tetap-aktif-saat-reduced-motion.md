# Efek Suara tetap diputar saat prefers-reduced-motion aktif

Saat pengguna mengaktifkan `prefers-reduced-motion`, animasi tetap dikurangi seperti sebelumnya, tetapi Efek Suara tetap diputar. Preferensi tersebut khusus untuk gerakan, bukan suara; selain itu, karena tidak ada tombol bisu terpisah, mematikannya di sini akan membuat pengguna tidak bisa menyalakannya kembali.

## Konsekuensi

- Logika pemutaran Efek Suara tidak bergantung pada `prefers-reduced-motion`.
- Umpan balik visual statis (kartu, teks, warna) tetap tampil tanpa animasi bagi pengguna reduced motion.
