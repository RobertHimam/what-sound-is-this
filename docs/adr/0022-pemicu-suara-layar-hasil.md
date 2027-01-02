# Pemicu Efek Suara di layar Hasil

Setiap kali layar Hasil tampil, game memutar Efek Suara penutup singkat. Bila hasil Tantangan adalah Skor Terbaik baru, bunyi penutup ditambah aksen perayaan khusus yang selaras dengan confetti dan banner Skor Terbaik baru. Tanpa rekor baru, hanya bunyi penutup yang diputar.

## Konsekuensi

- Pemicu di layar Hasil memakai penanda Skor Terbaik baru pada hasil Tantangan.
- Bunyi hanya diputar sekali saat layar Hasil tampil, bukan saat toggle bahasa atau render ulang.
- Layar Hasil dapat memakai ulang aksen bonus Rentetan atau menambah aset kecil baru.

## Revisi (implementasi)

Diimplementasikan di commit `a376c64`. Pemicu bunyi penutup (+ aksen perayaan bila Skor Terbaik baru) dipindah sinkron ke handler klik "Lihat Hasil" di layar Tantangan, sebelum `navigate` ke `/hasil`, agar pemutaran terjadi di dalam gestur pengguna dan lolos kebijakan autoplay iOS Safari. Effect saat mount layar Hasil (`src/routes/hasil.tsx`) hanya safety net best-effort bila hasil belum pernah diputar.

Bunyi diputar sekali per objek hasil (`playResultSfx` idempoten via `WeakSet` di `src/lib/sfx.ts`); back/forward atau render ulang dengan objek hasil yang sama tidak mengulang bunyi, sedangkan Tantangan baru menghasilkan objek hasil baru sehingga berbunyi lagi. Perilaku ini menggantikan frasa "setiap kali layar Hasil tampil" untuk navigasi kembali ke hasil yang sama.
