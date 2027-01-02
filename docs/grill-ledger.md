# Ledger Pertanyaan grill-with-docs — What Sound Is This

| No | Topik | Keputusan terkunci | Target dokumen | Status |
|----|-------|---------------------|----------------|--------|
| Q1 | Inti produk & audiens | Game tebak suara santai (bukan alat identifikasi); pemain mendengar Klip Suara lalu menebak sumber suara untuk Skor | ADR-0001, GLOSSARY | terkunci (A) |
| Q2 | Platform & bentuk aplikasi | Web app mobile-first (PWA-lite) lewat link, tanpa app native di rilis pertama | ADR-0002 | terkunci (A) |
| Q3 | Mode bermain di MVP | Solo saja; hot-seat dan multiplayer online di luar MVP | ADR-0003 | terkunci (A) |
| Q4 | Cara menjawab Ronde | Pilihan ganda 4 opsi (1 benar + 3 pengecoh) | ADR-0004 | terkunci (A) |
| Q5 | Sumber Klip Suara | Kurasi manual 30–50 klip bebas lisensi, dibundel di repo, per Kategori (hewan, alat, alam, kendaraan) | ADR-0005, GLOSSARY | terkunci (A) |
| Q6 | Struktur satu Tantangan | 10 Ronde tetap, tanpa timer, satu Tebakan per Ronde langsung dinilai, Skor di akhir | ADR-0006 | terkunci (A) |
| Q7 | Aturan Skor & umpan balik | 1 poin per Tebakan benar + 1 bonus setiap Rentetan mencapai 3 (Ronde 3, 6, 9); salah reset Rentetan; umpan balik instan; Skor maks 13 | ADR-0007, GLOSSARY | terkunci (B) |
| Q8 | Akun, penyimpanan & leaderboard | Tanpa akun dan tanpa leaderboard; Skor Terbaik disimpan di localStorage perangkat | ADR-0008, GLOSSARY | terkunci (B) |
| Q9 | Stack frontend | Bun + TanStack Start mode SPA + TypeScript + Tailwind CSS; aplikasi sepenuhnya statis | ADR-0009 | terkunci (B + follow-up) |
| Q10 | Hosting & deployment | Cloudflare Pages (aset statis; shell SPA `dist/client/index.html`, fallback SPA otomatis, tanpa `_redirects` — revisi M6 dari `_redirects` catch-all ke `/_shell.html`) | ADR-0010 | terkunci (A) |
| Q11 | Bahasa antarmuka | Bilingual ID/EN dengan toggle, default Indonesia, preferensi tersimpan di perangkat; label Kategori & jawaban dua bahasa | ADR-0011 | terkunci (C) |
| Q12 | Pemutaran Klip Suara | Autoplay tiap Ronde + putar ulang bebas; fallback tombol Putar jika autoplay diblokir | ADR-0012 | terkunci (A) |
| Q13 | Pemilihan Ronde per Tantangan | 10 Klip Suara berbeda, acak campur semua Kategori, tanpa layar pilih Kategori | ADR-0013 | terkunci (A) |
| Q14 | Arah visual & rasa permainan | Playful & colorful: warna cerah, kartu besar, ikon/emoji suara, font rounded, animasi ringan saat benar/salah | ADR-0014 | terkunci (A) |
| Q15 | Analytics & pelacakan | Cloudflare Web Analytics: agregat, tanpa cookie, tanpa event per pemain | ADR-0015 | terkunci (B) |
| Q16 | Constraint non-fungsional & tooling | Baseline sehat: browser modern, mobile-first, Lighthouse ≥ 90, aksesibilitas dasar, klip ≤ ~150 KB, Bun Test + 1 smoke test Playwright, CI GitHub Actions | ADR-0016 | terkunci (A) |
| Q17 | Jenis suara umpan balik | Efek Suara non-verbal pendek: bunyi ceria untuk benar, bunyi lembut menurun untuk salah; tanpa suara ucapan | ADR-0017, GLOSSARY | terkunci (A) |
| Q18 | Sumber & pemutaran Efek Suara | Berkas audio pendek dibundel di repo (dibuat sendiri, bebas lisensi, ≤ ~15 KB), diputar lewat elemen audio seperti Klip Suara; tanpa sintesis Web Audio | ADR-0018 | terkunci (A) |
| Q19 | Suara bonus Rentetan | Bunyi benar biasa + aksen suara tambahan singkat khusus saat bonus Rentetan (Rentetan 3/6/9) | ADR-0019 | terkunci (A) |
| Q20 | Kontrol bisu Efek Suara | Tanpa toggle bisu; Efek Suara selalu aktif dan ikut volume/senyap perangkat seperti Klip Suara | ADR-0020 | terkunci (A) |
| Q21 | Cakupan pemicu Efek Suara | Selain saat menjawab di Tantangan, Efek Suara juga diputar di layar Hasil; Beranda tanpa Efek Suara tambahan | ADR-0021 | terkunci (B) |
| Q22 | Pemicu Efek Suara di layar Hasil | Setiap kali layar Hasil tampil ada bunyi penutup singkat; bila Skor Terbaik baru, ditambah aksen perayaan khusus | ADR-0022 | terkunci (A) |
| Q23 | Efek Suara saat reduced motion | Efek Suara tetap diputar saat `prefers-reduced-motion` aktif; hanya animasi yang dikurangi | ADR-0023 | terkunci (A) |
| Q24 | Volume & durasi Efek Suara | Volume tetap sedang (sekitar 0,6–0,7), tidak lebih keras dari Klip Suara, durasi singkat | ADR-0024 | terkunci (A) |
| Q25 | Dasar penentuan Level | Tiap Klip Suara diberi Level Mudah/Sedang/Sulit secara manual saat kurasi, berdasarkan seberapa instan sumber suaranya dikenali (bukan Kategori, properti audio, atau statistik pemain) | ADR-0025, GLOSSARY | terkunci (A) |
| Q26 | Cara Level membentuk Tantangan | Pemain memilih Level di layar awal; satu Tantangan tetap 10 Ronde dan seluruhnya diambil acak tanpa duplikat dari Klip Suara ber-Level itu saja; Level tidak mengubah panjang Tantangan atau aturan Skor | ADR-0026 | terkunci (A) |
| Q27 | Asal Pengecoh dalam Tantangan ber-Level | Pengecoh harus berasal dari Kategori yang sama dan Level yang sama dengan jawaban benar; validasi katalog per Kategori × Level minimal 4 label unik per locale | ADR-0027 | terkunci (A) |
| Q28 | Skor Terbaik per Level | Skor Terbaik disimpan terpisah untuk tiap Level (Mudah, Sedang, Sulit); Beranda menampilkan rekor Level terpilih; Hasil membandingkan dengan rekor Level itu; Skor maks 13 di semua Level; rekor lama dimigrasikan ke Mudah | ADR-0028 | terkunci (A) |
| Q29 | Jumlah & sebaran Klip Suara | Total 72 Klip Suara: 24 per Level, 6 per Kategori × Level (40 klip lama diberi Level + 32 klip baru, 8 per Kategori); batas ≤ ~150 KB per klip tetap | ADR-0029 | terkunci (A) |
| Q30 | Sumber 32 Klip Suara baru | Wikimedia Commons, CC0/public domain, kurasi manual seperti klip lama; `source` + `license` dicatat di `src/data/clips.ts`; MP3 mono ~64 kbps ≤ ~150 KB | ADR-0030 | terkunci (A) |
| Q31 | Pemilih Level di Beranda | Deretan tiga tombol Mudah · Sedang · Sulit di Beranda, bawaan Mudah, pilihan terakhir diingat di perangkat (localStorage terpisah dari bahasa); Beranda menampilkan Skor Terbaik Level terpilih; satu tombol "Mulai" memakai Level itu | ADR-0031 | terkunci (A) |
| Q32 | Level di layar Hasil & "Main Tantangan Baru" | Hasil menampilkan chip Level; "Main Tantangan Baru" langsung memulai Tantangan baru di Level yang sama tanpa ke Beranda; ganti Level lewat "Kembali ke Beranda"; rekor tetap per Level | ADR-0032 | terkunci (A) |
| Q33 | Penamaan Level dua bahasa | Label teks polos: Mudah/Sedang/Sulit (ID) dan Easy/Medium/Hard (EN), tanpa deskripsi/ikon/warna khusus; nilai internal `mudah`/`sedang`/`sulit` | ADR-0033 | terkunci (A) |

**Status wawancara:** putaran awal selesai — seluruh topik inti terkunci (Q1–Q16); artefak: `PRD.md`, `TECHSTACK.md`, `GLOSSARY.md`, `docs/adr/0001`–`0016`. Putaran lanjutan (Efek Suara umpan balik) selesai — Q17–Q24 terkunci; artefak diperbarui (`PRD.md`, `PLAN.md`, `TECHSTACK.md`, `GLOSSARY.md`, `docs/adr/0017`–`0024`). Q17–Q24 sudah diimplementasikan di commit `a376c64` dan ter-deploy ke production; lihat [PLAN §10](../PLAN.md#10-lanjutan-pasca-m6--efek-suara-umpan-balik-q17q24).
Putaran lanjutan (Level Klip Suara) selesai — Q25–Q33 terkunci; artefak diperbarui (`PRD.md`, `PLAN.md` §11, `TECHSTACK.md`, `GLOSSARY.md`, `docs/adr/0025`–`0033`); **spesifikasi terkunci, implementasi belum dikerjakan**.
