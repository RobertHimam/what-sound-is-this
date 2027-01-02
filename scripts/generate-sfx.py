#!/usr/bin/env python3
"""Generate the bundled feedback sound effects (Efek Suara) for What Sound Is This.

Every sound is synthesized from scratch in pure Python (sine partials + envelopes,
no third-party samples) and encoded to mono MP3 with ffmpeg (libmp3lame).
License: CC0 1.0 Universal (public domain dedication) — original work created
for this repository. See public/audio/sfx/README.md.

Usage: python3 scripts/generate-sfx.py
Requires: python3 (stdlib only) and ffmpeg with libmp3lame.
"""

from __future__ import annotations

import math
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

SAMPLE_RATE = 44_100
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio" / "sfx"

# (harmonic multiplier, relative amplitude) — soft bell/chime spectrum.
CHIME = ((1.0, 1.0), (2.0, 0.32), (3.0, 0.10), (4.0, 0.04))
MELLOW = ((1.0, 1.0), (2.0, 0.12))
SPARKLE = ((1.0, 1.0), (2.0, 0.42), (3.0, 0.18), (4.0, 0.07))


def add_tone(
    buf: list[float],
    start: float,
    duration: float,
    freq: float,
    amp: float,
    *,
    attack: float = 0.008,
    decay: float = 5.5,
    release: float = 0.025,
    harmonics: tuple[tuple[float, float], ...] = CHIME,
) -> None:
    """Mix one enveloped harmonic tone into buf at time `start` (seconds)."""
    start_idx = int(start * SAMPLE_RATE)
    count = int(duration * SAMPLE_RATE)
    for i in range(count):
        t = i / SAMPLE_RATE
        env = min(1.0, t / attack) * math.exp(-decay * t)
        tail = (duration - t) / release
        if tail < 1.0:
            env *= max(0.0, tail)
        sample = 0.0
        for mult, h_amp in harmonics:
            sample += h_amp * math.sin(2.0 * math.pi * freq * mult * t)
        idx = start_idx + i
        if idx < len(buf):
            buf[idx] += amp * env * sample


def normalize(buf: list[float], peak: float) -> list[float]:
    current = max((abs(v) for v in buf), default=0.0)
    if current == 0.0:
        return buf
    scale = peak / current
    return [v * scale for v in buf]


def write_wav(path: Path, buf: list[float]) -> None:
    frames = b"".join(
        struct.pack("<h", max(-32767, min(32767, int(round(v * 32767)))))
        for v in buf
    )
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(frames)


def silence(seconds: float) -> list[float]:
    return [0.0] * int(seconds * SAMPLE_RATE)


def make_correct() -> list[float]:
    """Cheerful ascending chime: C6 -> E6 -> G6."""
    buf = silence(0.55)
    for start, freq in ((0.0, 1046.50), (0.085, 1318.51), (0.17, 1567.98)):
        add_tone(buf, start, 0.36, freq, 0.5, attack=0.006, decay=6.2, harmonics=CHIME)
    return normalize(buf, 0.82)


def make_wrong() -> list[float]:
    """Soft descending three-note sigh: E5 -> C5 -> A4, mellow and quiet."""
    buf = silence(0.60)
    for start, freq in ((0.0, 659.25), (0.14, 523.25), (0.28, 440.00)):
        add_tone(buf, start, 0.32, freq, 0.42, attack=0.02, decay=5.0, harmonics=MELLOW)
    return normalize(buf, 0.70)


def make_bonus() -> list[float]:
    """Short sparkling ascending arpeggio layered over the correct chime."""
    buf = silence(0.55)
    notes = (
        (0.0, 1567.98),
        (0.055, 2093.00),
        (0.11, 2637.02),
        (0.165, 3135.96),
    )
    for start, freq in notes:
        add_tone(buf, start, 0.30, freq, 0.36, attack=0.004, decay=8.5, harmonics=SPARKLE)
    add_tone(buf, 0.22, 0.30, 2637.02, 0.18, attack=0.004, decay=9.0, harmonics=SPARKLE)
    return normalize(buf, 0.80)


def make_result() -> list[float]:
    """Short closing cadence: C5 -> E5 -> G5 -> C6 resolving into a warm chord."""
    buf = silence(0.85)
    for start, freq in ((0.0, 523.25), (0.13, 659.25), (0.26, 783.99), (0.39, 1046.50)):
        add_tone(buf, start, 0.42, freq, 0.40, attack=0.01, decay=5.2, harmonics=CHIME)
    for freq in (523.25, 659.25, 783.99, 1046.50):
        add_tone(buf, 0.42, 0.43, freq, 0.22, attack=0.02, decay=3.6, harmonics=CHIME)
    return normalize(buf, 0.80)


def make_new_best() -> list[float]:
    """Celebration accent for a new Best Score: quick rising fanfare + sparkle."""
    buf = silence(0.95)
    fanfare = (
        (0.0, 1046.50),
        (0.06, 1318.51),
        (0.12, 1567.98),
        (0.18, 2093.00),
        (0.24, 2637.02),
    )
    for start, freq in fanfare:
        add_tone(buf, start, 0.34, freq, 0.34, attack=0.005, decay=7.5, harmonics=SPARKLE)
    for freq in (1046.50, 1318.51, 1567.98, 2093.00):
        add_tone(buf, 0.34, 0.61, freq, 0.20, attack=0.015, decay=3.0, harmonics=CHIME)
    for start, freq in ((0.42, 3135.96), (0.52, 2637.02), (0.60, 3135.96)):
        add_tone(buf, start, 0.30, freq, 0.14, attack=0.004, decay=9.5, harmonics=SPARKLE)
    return normalize(buf, 0.85)


SOUNDS = {
    "correct": make_correct,
    "wrong": make_wrong,
    "bonus": make_bonus,
    "result": make_result,
    "new-best": make_new_best,
}


def encode_mp3(wav_path: Path, mp3_path: Path) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(wav_path),
            "-map_metadata",
            "-1",
            "-ac",
            "1",
            "-ar",
            str(SAMPLE_RATE),
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "64k",
            str(mp3_path),
        ],
        check=True,
    )


def main() -> int:
    if shutil.which("ffmpeg") is None:
        print("error: ffmpeg not found on PATH", file=sys.stderr)
        return 1
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="wsit-sfx-") as tmp:
        tmp_dir = Path(tmp)
        for name, build in SOUNDS.items():
            wav_path = tmp_dir / f"{name}.wav"
            mp3_path = OUT_DIR / f"{name}.mp3"
            write_wav(wav_path, build())
            encode_mp3(wav_path, mp3_path)
            print(f"{mp3_path.relative_to(OUT_DIR.parent.parent.parent)}: {mp3_path.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
