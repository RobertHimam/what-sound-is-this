# Efek Suara (SFX)

Bunyi non-verbal pendek untuk umpan balik permainan (ADR-0017–0024).

| Berkas | Dipakai untuk | Durasi |
|--------|---------------|--------|
| `correct.mp3` | Tebakan benar (chime naik C6–E6–G6) | ~0,55 dtk |
| `wrong.mp3` | Tebakan salah (turun lembut E5–C5–A4) | ~0,60 dtk |
| `bonus.mp3` | Aksen bonus Rentetan 3/6/9 (arpeggio naik) | ~0,55 dtk |
| `result.mp3` | Bunyi penutup saat layar Hasil tampil | ~0,85 dtk |
| `new-best.mp3` | Aksen perayaan Skor Terbaik baru | ~0,95 dtk |

## Asal & lisensi

Semua berkas disintesis dari nol oleh `scripts/generate-sfx.py` (gelombang sinus
harmonik + amplop, tanpa sampel pihak ketiga), lalu dikodekan ke MP3 mono 44,1 kHz
64 kbps dengan `ffmpeg` (`libmp3lame`). Karya asli untuk repo ini; dilepas ke
domain publik di bawah **CC0 1.0 Universal** (bebas lisensi, tanpa atribusi).

Regenerasi: `python3 scripts/generate-sfx.py` (butuh Python 3 dan ffmpeg).
