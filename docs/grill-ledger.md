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

**Status wawancara:** selesai — seluruh topik inti terkunci (Q1–Q16). Artefak final: `PRD.md`, `TECHSTACK.md`, `GLOSSARY.md`, dan `docs/adr/0001`–`0016`.
