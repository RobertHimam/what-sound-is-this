# Aset Efek Suara dibundel dan diputar seperti Klip Suara

Efek Suara disimpan sebagai berkas audio pendek yang dibundel di repo (dibuat sendiri, bebas lisensi, masing-masing sekitar ≤ 15 KB) dan diputar lewat elemen audio seperti Klip Suara. Sintesis Web Audio API di browser tidak dipakai agar konsisten dengan pipeline audio yang sudah teruji di tiga browser dan CI, mudah di-preload dan diuji, serta lisensi asetnya jelas.

## Konsekuensi

- Menambah aset statis kecil ke output build; ukurannya ikut diverifikasi di CI.
- Tidak ada dependensi atau API browser baru untuk pemutaran suara.
- Pemutaran tetap tunduk pada kebijakan autoplay browser; karena dipicu oleh pilihan pemain, pemutaran diizinkan.
