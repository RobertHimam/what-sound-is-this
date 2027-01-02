/**
 * Efek Suara non-verbal (ADR-0017–0024): pemetaan murni hasil → bunyi,
 * plus pemutar HTMLAudioElement tanpa Web Audio API.
 *
 * Aset di public/audio/sfx/ disintesis sendiri lewat scripts/generate-sfx.py
 * (lisensi CC0 1.0 Universal; lihat public/audio/sfx/README.md).
 */

export type SfxName = "correct" | "wrong" | "bonus" | "result" | "newBest";

/** Volume tetap sedang (0,6–0,7), tidak lebih keras dari Klip Suara (ADR-0024). */
export const SFX_VOLUME = 0.65;

export const SFX_FILES: Record<SfxName, string> = {
	correct: "/audio/sfx/correct.mp3",
	wrong: "/audio/sfx/wrong.mp3",
	bonus: "/audio/sfx/bonus.mp3",
	result: "/audio/sfx/result.mp3",
	newBest: "/audio/sfx/new-best.mp3",
};

export const SFX_NAMES: readonly SfxName[] = Object.keys(
	SFX_FILES,
) as SfxName[];

/** Hasil Tebakan yang menentukan Efek Suara (ADR-0017, ADR-0019). */
export interface AnswerSfxOutcome {
	isCorrect: boolean;
	bonus: boolean;
}

/** Hasil Tantangan yang menentukan bunyi penutup + aksen perayaan (ADR-0022). */
export interface ResultSfxOutcome {
	isNewBest: boolean;
}

/** Benar → chime; bila bonus Rentetan → ditambah aksen bonus. Salah → bunyi lembut menurun. */
export function sfxForAnswer(outcome: AnswerSfxOutcome): SfxName[] {
	if (!outcome.isCorrect) return ["wrong"];
	return outcome.bonus ? ["correct", "bonus"] : ["correct"];
}

/** Layar Hasil selalu berbunyi penutup; Skor Terbaik baru menambah aksen perayaan. */
export function sfxForResult(outcome: ResultSfxOutcome): SfxName[] {
	return outcome.isNewBest ? ["result", "newBest"] : ["result"];
}

const playedResults = new WeakSet<object>();

/**
 * Putar bunyi penutup (+ aksen perayaan bila Skor Terbaik baru) untuk satu objek hasil.
 * Idempoten per objek: panggilan berikutnya dengan result yang sama tidak memutar ulang,
 * sedangkan Tantangan baru (objek GameResult baru) berbunyi lagi.
 *
 * Dipanggil sinkron di handler klik "Lihat Hasil" agar lolos kebijakan autoplay
 * (termasuk iOS Safari), lalu sebagai safety net best-effort dari mount layar Hasil
 * bila result belum pernah diputar. Back/forward atau render ulang dengan objek
 * result yang sama sengaja tidak memutar ulang; objek hasil Tantangan baru berbunyi lagi.
 */
export function playResultSfx(result: ResultSfxOutcome): void {
	if (playedResults.has(result)) return;
	playedResults.add(result);
	preloadSfx();
	playSfxList(sfxForResult(result));
}

const audioPool = new Map<SfxName, HTMLAudioElement>();

function ensureAudio(name: SfxName): HTMLAudioElement | null {
	const existing = audioPool.get(name);
	if (existing) return existing;
	if (typeof Audio === "undefined") return null;
	try {
		const audio = new Audio();
		audio.preload = "auto";
		audio.volume = SFX_VOLUME;
		audio.src = SFX_FILES[name];
		audioPool.set(name, audio);
		return audio;
	} catch {
		return null;
	}
}

/** Pra-muat semua aset Efek Suara; idempoten dan tidak melempar error. */
export function preloadSfx(): void {
	for (const name of SFX_NAMES) ensureAudio(name);
}

/**
 * Putar satu Efek Suara. Semua kegagalan (Audio tidak tersedia, play() ditolak,
 * NotAllowedError, error jaringan) diabaikan diam-diam (ADR-0024).
 */
export function playSfx(name: SfxName): void {
	const audio = ensureAudio(name);
	if (!audio) return;
	try {
		audio.volume = SFX_VOLUME;
		if (audio.readyState > 0) audio.currentTime = 0;
	} catch {
		// Abaikan; play() tetap mencoba dari awal.
	}
	try {
		const attempt = audio.play();
		if (attempt) attempt.catch(() => {});
	} catch {
		// Abaikan kegagalan sinkron.
	}
}

/** Putar beberapa Efek Suara berurutan (mis. benar lalu aksen bonus). */
export function playSfxList(names: readonly SfxName[]): void {
	for (const name of names) playSfx(name);
}
