import { expect, type Page } from "@playwright/test";
import { categories, clips } from "../src/data/clips";
import { buildChallenge } from "../src/lib/challenge";
import type { Locale } from "../src/types/domain";

export const BEST_SCORE_KEY = "wsit.bestScore";
export const LOCALE_KEY = "wsit.locale";

export interface ExpectedRound {
	clipId: string;
	audioFile: string;
	correctLabel: string;
	wrongLabel: string;
	optionLabels: string[];
}

const clipById = new Map(clips.map((clip) => [clip.id, clip]));

/**
 * Tantangan yang identik dengan yang dibuat aplikasi saat Math.random = () => 0.
 * Dipakai agar test tidak bergantung pada Klip Suara acak.
 */
export function expectedChallenge(locale: Locale = "id"): ExpectedRound[] {
	const challenge = buildChallenge(clips, categories, locale, () => 0);
	return challenge.rounds.map((round) => {
		const correct = clipById.get(round.correctOptionId);
		if (!correct) throw new Error(`Unknown clip: ${round.correctOptionId}`);
		const optionLabels = round.options.map((option) => {
			const clip = clipById.get(option.clipId);
			if (!clip) throw new Error(`Unknown clip: ${option.clipId}`);
			return clip.answer[locale];
		});
		const correctLabel = correct.answer[locale];
		const wrongLabel = optionLabels.find((label) => label !== correctLabel);
		if (!wrongLabel) throw new Error(`No wrong option for ${round.clipId}`);
		return {
			clipId: round.clipId,
			audioFile: correct.audioFile,
			correctLabel,
			wrongLabel,
			optionLabels,
		};
	});
}

export const COPY = {
	id: {
		homeTitle: "Suara apa ini?",
		start: "Mulai Tantangan",
		optionsGroup: "Pilih Tebakan",
		round: (n: number) => `Ronde ${n} dari 10`,
		progressAria: (n: number) => `Progres Ronde ${n} dari 10`,
		next: (n: number) => `Lanjut ke Ronde ${n}`,
		toResults: "Lihat Hasil",
		resultsTitle: "Tantangan selesai!",
		playAgain: "Main Tantangan Baru",
		backHome: "Kembali ke Beranda",
		playAudio: "Putar Klip Suara",
		pauseAudio: "Jeda Klip Suara",
		replayAudio: "Putar ulang Klip Suara",
		playingCaption: "Sedang diputar… dengarkan baik-baik",
		tapPlayCaption: "Ketuk tombol putar, lalu dengarkan klipnya.",
		loadFailedCaption: "Klip gagal dimuat. Coba putar ulang.",
		bonusBadge: "Bonus +1",
		score: (n: number) => `Skor ${n}`,
		streak: (n: number) => `Rentetan ${n}`,
		metaTitle: "What Sound Is This — Game Tebak Suara",
		metaDescription:
			"Game tebak suara santai — dengarkan klipnya, tebak suaranya. 10 ronde, tanpa timer, tanpa akun.",
		enLabel: "English EN",
		idLabel: "Indonesia ID",
	},
	en: {
		homeTitle: "What sound is this?",
		start: "Start a Challenge",
		optionsGroup: "Choose a guess",
		round: (n: number) => `Round ${n} of 10`,
		progressAria: (n: number) => `Round progress ${n} of 10`,
		next: (n: number) => `Continue to Round ${n}`,
		toResults: "See Results",
		resultsTitle: "Challenge complete!",
		playAgain: "Play a New Challenge",
		backHome: "Back to Home",
		playAudio: "Play Sound Clip",
		pauseAudio: "Pause Sound Clip",
		replayAudio: "Replay Sound Clip",
		playingCaption: "Playing… listen closely",
		tapPlayCaption: "Tap play, then listen to the clip.",
		loadFailedCaption: "Clip failed to load. Try replaying.",
		bonusBadge: "Bonus +1",
		score: (n: number) => `Score ${n}`,
		streak: (n: number) => `Streak ${n}`,
		metaTitle: "What Sound Is This — Guess the Sound Game",
		metaDescription:
			"A casual sound guessing game — listen to the clip, guess the sound. 10 rounds, no timer, no account.",
		enLabel: "English EN",
		idLabel: "Indonesia ID",
	},
} as const;

/** Paksa RNG halaman deterministik; harus dipanggil sebelum page.goto. */
export async function useDeterministicRng(page: Page): Promise<void> {
	await page.addInitScript(() => {
		Math.random = () => 0;
	});
}

export interface AudioPlayLogEntry {
	src: string;
	/** location.pathname saat play() dipanggil (sebelum navigasi berikutnya). */
	path: string;
	volume: number;
	currentTime: number;
	userActivation?: boolean;
}

/** Catat panggilan HTMLMediaElement.play() beserta konteksnya untuk verifikasi audio. */
export async function installAudioSpy(page: Page): Promise<void> {
	await page.addInitScript(() => {
		type LogEntry = {
			src: string;
			path: string;
			volume: number;
			currentTime: number;
			userActivation?: boolean;
		};
		const w = window as unknown as {
			__wsitPlayCalls?: string[];
			__wsitPlayLog?: LogEntry[];
		};
		w.__wsitPlayCalls = [];
		w.__wsitPlayLog = [];
		const originalPlay = HTMLMediaElement.prototype.play;
		HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
			w.__wsitPlayCalls?.push(this.src);
			const activation = (
				navigator as Navigator & {
					userActivation?: { isActive?: boolean };
				}
			).userActivation;
			w.__wsitPlayLog?.push({
				src: this.src,
				path: window.location.pathname,
				volume: this.volume,
				currentTime: this.currentTime,
				...(activation ? { userActivation: activation.isActive } : {}),
			});
			return originalPlay.call(this);
		};
	});
}

export function getSfxPlayLog(page: Page): Promise<AudioPlayLogEntry[]> {
	return page.evaluate(() => {
		const log =
			(
				window as unknown as {
					__wsitPlayLog?: AudioPlayLogEntry[];
				}
			).__wsitPlayLog ?? [];
		return log.filter((entry) => entry.src.includes("/audio/sfx/"));
	});
}

export function getPlayCalls(page: Page): Promise<string[]> {
	return page.evaluate(
		() =>
			(window as unknown as { __wsitPlayCalls?: string[] }).__wsitPlayCalls ?? [],
	);
}

/** Panggilan play() khusus Efek Suara, dinormalkan ke nama berkas (mis. "correct.mp3"). */
export async function getSfxPlayCalls(page: Page): Promise<string[]> {
	const calls = await getPlayCalls(page);
	const marker = "/audio/sfx/";
	return calls
		.filter((url) => url.includes(marker))
		.map((url) => url.slice(url.indexOf(marker) + marker.length));
}

export function optionGroup(page: Page, locale: Locale) {
	return page.locator(
		`fieldset[aria-label="${COPY[locale].optionsGroup}"]`,
	);
}

export async function expectRoundHeading(
	page: Page,
	locale: Locale,
	round: number,
): Promise<void> {
	await expect(
		page.getByRole("heading", { level: 1, name: COPY[locale].round(round) }),
	).toBeVisible();
}

export function scoreSlot(page: Page) {
	return page.locator("main section span.tabular-nums");
}

/** Kartu Skor Terbaik di Beranda (mobile). */
export function bestScoreCard(page: Page, locale: Locale = "id") {
	const label =
		locale === "id"
			? "Skor Terbaik di perangkat ini"
			: "Best Score on this device";
	return page.locator("section", { hasText: label }).filter({ visible: true });
}

/** Jawab Ronde aktif: benar atau salah, lalu verifikasi label opsi & umpan balik. */
export async function answerRound(
	page: Page,
	locale: Locale,
	roundIndex: number,
	correct: boolean,
): Promise<void> {
	const round = expectedChallenge(locale)[roundIndex];
	await expectRoundHeading(page, locale, roundIndex + 1);
	const group = optionGroup(page, locale);
	await expect(group).toBeVisible();
	for (const label of round.optionLabels) {
		await expect(
			group.getByRole("button", { name: label, exact: true }),
		).toBeVisible();
	}
	await expect(group.getByRole("button")).toHaveCount(4);

	const label = correct ? round.correctLabel : round.wrongLabel;
	await group.getByRole("button", { name: label, exact: true }).click();

	const feedback = page.locator("output");
	await expect(feedback).toBeVisible();
	if (correct) {
		await expect(feedback).toContainText(
			locale === "id"
				? `Benar! Jawabanmu: ${round.correctLabel}`
				: `Correct! Your answer: ${round.correctLabel}`,
		);
	} else {
		await expect(feedback).toContainText(
			locale === "id"
				? `Bukan itu. Jawaban benar: ${round.correctLabel}`
				: `Not quite. The correct answer is: ${round.correctLabel}`,
		);
	}
}

/** Klik CTA Lanjut / Lihat Hasil setelah Ronde dijawab. */
export async function goToNextRound(
	page: Page,
	locale: Locale,
	roundIndex: number,
): Promise<void> {
	const last = roundIndex === 9;
	const name = last
		? COPY[locale].toResults
		: COPY[locale].next(roundIndex + 2);
	await page.getByRole("button", { name }).click();
}

/** Selesaikan 10 Ronde sesuai pola (true = benar). Tidak mengklik tombol akhir. */
export async function playChallenge(
	page: Page,
	locale: Locale,
	pattern: readonly boolean[],
): Promise<void> {
	if (pattern.length !== 10) throw new Error("pattern must have 10 rounds");
	for (let i = 0; i < 10; i++) {
		await answerRound(page, locale, i, pattern[i]);
		if (i < 9) await goToNextRound(page, locale, i);
	}
}
