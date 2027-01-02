import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import {
	playResultSfx,
	playSfx,
	playSfxList,
	preloadSfx,
	SFX_FILES,
	SFX_NAMES,
	SFX_VOLUME,
	sfxForAnswer,
	sfxForResult,
} from "./sfx";

const PUBLIC_DIR = join(import.meta.dir, "../../public");
const MAX_BYTES = 15 * 1024; // 15360 byte

describe("pemetaan Efek Suara", () => {
	test("Tebakan benar tanpa bonus: hanya bunyi benar", () => {
		expect(sfxForAnswer({ isCorrect: true, bonus: false })).toEqual([
			"correct",
		]);
	});

	test("Tebakan benar dengan bonus Rentetan: bunyi benar + aksen bonus", () => {
		expect(sfxForAnswer({ isCorrect: true, bonus: true })).toEqual([
			"correct",
			"bonus",
		]);
	});

	test("Tebakan salah: hanya bunyi salah (bonus diabaikan)", () => {
		expect(sfxForAnswer({ isCorrect: false, bonus: false })).toEqual(["wrong"]);
		expect(sfxForAnswer({ isCorrect: false, bonus: true })).toEqual(["wrong"]);
	});

	test("layar Hasil tanpa Skor Terbaik baru: hanya bunyi penutup", () => {
		expect(sfxForResult({ isNewBest: false })).toEqual(["result"]);
	});

	test("layar Hasil dengan Skor Terbaik baru: bunyi penutup + aksen perayaan", () => {
		expect(sfxForResult({ isNewBest: true })).toEqual(["result", "newBest"]);
	});
});

describe("aset Efek Suara", () => {
	test("volume tetap sedang 0,6–0,7", () => {
		expect(SFX_VOLUME).toBeGreaterThanOrEqual(0.6);
		expect(SFX_VOLUME).toBeLessThanOrEqual(0.7);
	});

	test("semua bunyi yang dirujuk ada di public/audio/sfx, .mp3, <= 15 KB", () => {
		for (const name of SFX_NAMES) {
			const file = SFX_FILES[name];
			expect(file.startsWith("/audio/sfx/")).toBe(true);
			expect(file.endsWith(".mp3")).toBe(true);
			const filePath = join(PUBLIC_DIR, file);
			expect(existsSync(filePath)).toBe(true);
			const size = statSync(filePath).size;
			expect(size).toBeGreaterThan(0);
			expect(size).toBeLessThanOrEqual(MAX_BYTES);
		}
	});

	test("lima bunyi terpetakan dan tidak ada berkas .mp3 yatim di public/audio/sfx", () => {
		expect([...SFX_NAMES].sort()).toEqual([
			"bonus",
			"correct",
			"newBest",
			"result",
			"wrong",
		]);
		const referenced = new Set(
			SFX_NAMES.map((name) => SFX_FILES[name].replace(/^\/audio\/sfx\//, "")),
		);
		const files = [
			...new Bun.Glob("*.mp3").scanSync(join(PUBLIC_DIR, "audio/sfx")),
		];
		expect(new Set(files)).toEqual(referenced);
	});

	test("pemutar aman saat Audio tidak tersedia (gagal diam-diam)", () => {
		expect(typeof Audio).toBe("undefined");
		expect(() => preloadSfx()).not.toThrow();
		expect(() => playSfx("correct")).not.toThrow();
		expect(() =>
			playSfxList(sfxForAnswer({ isCorrect: true, bonus: true })),
		).not.toThrow();
		expect(() => playSfxList(sfxForResult({ isNewBest: true }))).not.toThrow();
		expect(() => playResultSfx({ isNewBest: true })).not.toThrow();
	});
});

/** Stub global Audio yang merekam src/preload/volume/currentTime dan panggilan play(). */
class FakeAudio {
	static instances: FakeAudio[] = [];
	src = "";
	preload = "";
	volume = 1;
	currentTime = 0;
	readyState = 4;
	playCalls = 0;
	playMode: "resolve" | "reject" | "throw" = "resolve";

	constructor() {
		FakeAudio.instances.push(this);
	}

	play(): Promise<void> {
		this.playCalls += 1;
		if (this.playMode === "throw") throw new Error("sync play failure");
		if (this.playMode === "reject") {
			return Promise.reject(
				new DOMException("play() blocked", "NotAllowedError"),
			);
		}
		return Promise.resolve();
	}
}

async function withFakeAudio(run: () => void | Promise<void>): Promise<void> {
	const globalWithAudio = globalThis as { Audio?: unknown };
	const original = globalWithAudio.Audio;
	globalWithAudio.Audio = FakeAudio;
	try {
		await run();
	} finally {
		if (original === undefined) {
			delete globalWithAudio.Audio;
		} else {
			globalWithAudio.Audio = original;
		}
	}
}

describe("pemutar Efek Suara (stub Audio)", () => {
	test("pra-muat membuat elemen audio dengan volume tetap dan preload auto", async () => {
		await withFakeAudio(() => {
			preloadSfx();
			// Pool modul bisa sudah terisi dari test lain; elemen tetap harus milik stub.
			expect(FakeAudio.instances.length).toBe(SFX_NAMES.length);
			for (const audio of FakeAudio.instances) {
				expect(audio.preload).toBe("auto");
				expect(audio.volume).toBe(SFX_VOLUME);
				expect(audio.src.startsWith("/audio/sfx/")).toBe(true);
			}
			const sources = FakeAudio.instances.map((audio) => audio.src).sort();
			expect(sources).toEqual(
				SFX_NAMES.map((name) => SFX_FILES[name]).sort(),
			);
		});
	});

	test("volume diterapkan ke Audio saat play dan currentTime di-reset saat play ulang", async () => {
		await withFakeAudio(() => {
			preloadSfx();
			const correct = FakeAudio.instances.find(
				(audio) => audio.src === SFX_FILES.correct,
			);
			expect(correct).toBeDefined();
			if (!correct) return;

			// Volume diubah dari luar: playSfx tetap menerapkan SFX_VOLUME (0.65).
			correct.volume = 0.1;
			correct.currentTime = 0.42;
			const playsBefore = correct.playCalls;
			playSfx("correct");
			expect(correct.volume).toBe(SFX_VOLUME);
			expect(correct.volume).toBe(0.65);
			expect(correct.currentTime).toBe(0);
			expect(correct.playCalls).toBe(playsBefore + 1);

			// Play ulang saat posisi di tengah: currentTime kembali 0.
			correct.currentTime = 0.3;
			playSfx("correct");
			expect(correct.volume).toBe(SFX_VOLUME);
			expect(correct.currentTime).toBe(0);
			expect(correct.playCalls).toBe(playsBefore + 2);
		});
	});

	test("play() ditolak atau melempar sinkron diabaikan diam-diam", async () => {
		await withFakeAudio(async () => {
			preloadSfx();
			const correct = FakeAudio.instances.find(
				(audio) => audio.src === SFX_FILES.correct,
			);
			const wrong = FakeAudio.instances.find(
				(audio) => audio.src === SFX_FILES.wrong,
			);
			expect(correct).toBeDefined();
			expect(wrong).toBeDefined();
			if (!correct || !wrong) return;

			correct.playMode = "reject";
			wrong.playMode = "throw";
			expect(() => playSfx("correct")).not.toThrow();
			expect(() => playSfx("wrong")).not.toThrow();
			// Biarkan rejection promise terserap oleh .catch di modul.
			await Promise.resolve();
			await Promise.resolve();
		});
	});

	test("playResultSfx idempoten per objek hasil; objek hasil baru berbunyi lagi", async () => {
		await withFakeAudio(() => {
			preloadSfx();
			const plays = (suffix: string) =>
				FakeAudio.instances.filter((audio) => audio.src.endsWith(suffix))
					.reduce((total, audio) => total + audio.playCalls, 0);

			const resultA = { isNewBest: true };
			const resultBefore = plays("/result.mp3");
			const newBestBefore = plays("/new-best.mp3");

			playResultSfx(resultA);
			expect(plays("/result.mp3")).toBe(resultBefore + 1);
			expect(plays("/new-best.mp3")).toBe(newBestBefore + 1);

			// Objek hasil sama (mount ulang Hasil, toggle bahasa, re-render): tidak mengulang.
			playResultSfx(resultA);
			playResultSfx(resultA);
			expect(plays("/result.mp3")).toBe(resultBefore + 1);
			expect(plays("/new-best.mp3")).toBe(newBestBefore + 1);

			// Objek hasil baru (Tantangan baru) tanpa rekor baru: hanya bunyi penutup.
			playResultSfx({ isNewBest: false });
			expect(plays("/result.mp3")).toBe(resultBefore + 2);
			expect(plays("/new-best.mp3")).toBe(newBestBefore + 1);

			for (const audio of FakeAudio.instances) {
				expect(audio.volume).toBe(SFX_VOLUME);
			}
		});
	});
});
