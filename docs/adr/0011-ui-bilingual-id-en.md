# UI bilingual Indonesia–Inggris dengan toggle

Seluruh teks antarmuka tersedia dalam Bahasa Indonesia (default) dan Bahasa Inggris, dengan toggle bahasa yang tersimpan di perangkat. Label Kategori dan jawaban Klip Suara disimpan dalam kedua bahasa. Tidak ada bahasa lain di luar ID/EN untuk MVP.

## Konsekuensi

- Semua string UI ada di kamus terpusat (ID dan EN), bukan tersebar di komponen.
- Setiap Klip Suara/jawaban memiliki label `id` dan `en`; Pengecoh dibentuk dari Kategori yang sama dalam bahasa yang sama.
