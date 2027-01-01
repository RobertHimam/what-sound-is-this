import type { Locale } from "../types/domain";
import { MAX_SCORE } from "./scoring";

export const BEST_SCORE_KEY = "wsit.bestScore";
export const LOCALE_KEY = "wsit.locale";
export const DEFAULT_LOCALE: Locale = "id";

interface StorageLike {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
	try {
		if (typeof localStorage === "undefined") return null;
		return localStorage;
	} catch {
		return null;
	}
}

/** Baca Skor Terbaik. Return 0 bila tidak ada/rusak/storage diblokir. */
export function getBestScore(storage: StorageLike | null = defaultStorage()): number {
	try {
		const raw = storage?.getItem(BEST_SCORE_KEY);
		if (raw === null || raw === undefined) return 0;
		const value = Number.parseInt(raw, 10);
		if (!Number.isFinite(value) || value < 0) return 0;
		return Math.min(MAX_SCORE, value);
	} catch {
		return 0;
	}
}

/** Simpan Skor Terbaik hanya bila lebih tinggi dari yang tersimpan. Return Skor Terbaik efektif. */
export function saveBestScore(
	score: number,
	storage: StorageLike | null = defaultStorage(),
): number {
	const current = getBestScore(storage);
	const next = Math.max(current, Math.min(MAX_SCORE, score));
	try {
		storage?.setItem(BEST_SCORE_KEY, String(next));
	} catch {
		// Storage diblokir penuh: aplikasi tetap berjalan, Skor Terbaik tidak persisten.
	}
	return next;
}

/** Hasil pembaruan Skor Terbaik setelah satu Tantangan selesai. */
export interface BestScoreUpdate {
	previousBest: number;
	bestScore: number;
	isNewBest: boolean;
}

/** Simpan Skor Terbaik bila lebih tinggi dari sebelumnya, sekaligus laporkan apakah itu rekor baru. */
export function recordBestScore(
	score: number,
	storage: StorageLike | null = defaultStorage(),
): BestScoreUpdate {
	const previousBest = getBestScore(storage);
	const bestScore = saveBestScore(score, storage);
	return {
		previousBest,
		bestScore,
		isNewBest: score > previousBest,
	};
}

/** Baca preferensi bahasa. Default "id" bila kosong/rusak/diblokir. */
export function getLocale(storage: StorageLike | null = defaultStorage()): Locale {
	try {
		return storage?.getItem(LOCALE_KEY) === "en" ? "en" : DEFAULT_LOCALE;
	} catch {
		return DEFAULT_LOCALE;
	}
}

export function saveLocale(
	locale: Locale,
	storage: StorageLike | null = defaultStorage(),
): void {
	try {
		storage?.setItem(LOCALE_KEY, locale);
	} catch {
		// Abaikan: locale hanya preferensi tampilan.
	}
}
