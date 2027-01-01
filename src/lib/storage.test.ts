import { describe, expect, test } from "bun:test";
import {
	BEST_SCORE_KEY,
	LOCALE_KEY,
	getBestScore,
	getLocale,
	recordBestScore,
	saveBestScore,
	saveLocale,
} from "./storage";

function memoryStorage(initial: Record<string, string> = {}) {
	const map = new Map(Object.entries(initial));
	return {
		getItem: (key: string) => map.get(key) ?? null,
		setItem: (key: string, value: string) => {
			map.set(key, value);
		},
		map,
	};
}

describe("storage best score", () => {
	test("kosong -> 0", () => {
		expect(getBestScore(memoryStorage())).toBe(0);
	});

	test("hanya naik: skor lebih rendah tidak menimpa", () => {
		const s = memoryStorage();
		expect(saveBestScore(7, s)).toBe(7);
		expect(saveBestScore(3, s)).toBe(7);
		expect(s.map.get(BEST_SCORE_KEY)).toBe("7");
		expect(saveBestScore(13, s)).toBe(13);
	});

	test("nilai di atas 13 dibatasi ke 13", () => {
		const s = memoryStorage();
		expect(saveBestScore(99, s)).toBe(13);
	});

	test("nilai tersimpan rusak dibaca sebagai 0", () => {
		expect(getBestScore(memoryStorage({ [BEST_SCORE_KEY]: "abc" }))).toBe(0);
		expect(getBestScore(memoryStorage({ [BEST_SCORE_KEY]: "-5" }))).toBe(0);
	});

	test("storage null (tidak tersedia) tidak crash", () => {
		expect(getBestScore(null)).toBe(0);
		expect(saveBestScore(5, null)).toBe(5);
	});

	test("recordBestScore melaporkan rekor baru hanya saat skor lebih tinggi", () => {
		const s = memoryStorage({ [BEST_SCORE_KEY]: "9" });
		expect(recordBestScore(10, s)).toEqual({
			previousBest: 9,
			bestScore: 10,
			isNewBest: true,
		});
		expect(recordBestScore(8, s)).toEqual({
			previousBest: 10,
			bestScore: 10,
			isNewBest: false,
		});
		expect(recordBestScore(10, s).isNewBest).toBe(false);
	});
});

describe("storage locale", () => {
	test("default id bila belum tersimpan", () => {
		expect(getLocale(memoryStorage())).toBe("id");
	});

	test("tersimpan en dibaca kembali", () => {
		const s = memoryStorage();
		saveLocale("en", s);
		expect(s.map.get(LOCALE_KEY)).toBe("en");
		expect(getLocale(s)).toBe("en");
	});

	test("nilai asing jatuh ke default id", () => {
		expect(getLocale(memoryStorage({ [LOCALE_KEY]: "fr" }))).toBe("id");
	});
});

describe("storage diblokir (throw)", () => {
	const blocked = {
		getItem(): string | null {
			throw new Error("SecurityError: access denied");
		},
		setItem(): void {
			throw new Error("QuotaExceededError");
		},
	};

	test("getBestScore tidak crash, return 0", () => {
		expect(() => getBestScore(blocked)).not.toThrow();
		expect(getBestScore(blocked)).toBe(0);
	});

	test("saveBestScore tidak crash", () => {
		expect(() => saveBestScore(9, blocked)).not.toThrow();
	});

	test("getLocale tidak crash, return default id", () => {
		expect(getLocale(blocked)).toBe("id");
	});

	test("saveLocale tidak crash", () => {
		expect(() => saveLocale("en", blocked)).not.toThrow();
	});
});
