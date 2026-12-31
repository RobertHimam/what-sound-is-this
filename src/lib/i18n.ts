import type { Locale } from "../types/domain";

const id = {
	homeTitle: "Suara apa ini?",
	homeTagline: "Dengarkan klipnya, tebak suaranya!",
	bestScoreLabel: "Skor Terbaik",
	noBestScoreYet: "Belum ada Skor Terbaik — main sekarang!",
	categoriesLabel: "Kategori suara",
	howToPlayTitle: "Cara main",
	step1: "Dengarkan Klip Suara yang diputar otomatis.",
	step2: "Pilih 1 dari 4 Tebakan yang tersedia.",
	step3: "Jawab benar beruntun untuk bonus Rentetan. 10 Ronde, tanpa timer!",
	startChallenge: "Mulai Tantangan",
	challengeTitle: "Tantangan",
	roundOf: "Ronde {current} dari {total}",
	scoreLabel: "Skor",
	streakLabel: "Rentetan",
	listen: "Dengarkan",
	play: "Putar",
	replay: "Putar ulang",
	chooseAnswer: "Suara apa ini?",
	correctTitle: "Benar!",
	correctWithAnswer: "Benar! Jawabanmu: {answer}",
	bonusStreak: "Rentetan {streak} — bonus +1 poin!",
	scoreNow: "Skor {score}.",
	wrongTitle: "Salah",
	wrongWithAnswer: "Salah. Jawaban yang benar: {answer}",
	streakReset: "Rentetan mulai lagi dari 0.",
	nextRound: "Lanjut ke Ronde {round}",
	toResults: "Lihat Hasil",
	resultsTitle: "Hasil Tantangan",
	finalScoreLabel: "Skor akhirmu",
	scoreOutOf: "{score} dari {max}",
	newBestScore: "Skor Terbaik baru!",
	bestScoreNow: "Skor Terbaik di perangkat ini: {score}",
	breakdownCorrect: "Benar",
	breakdownBonus: "Bonus Rentetan",
	breakdownWrong: "Salah",
	playAgain: "Main Tantangan Baru",
	backHome: "Kembali ke Beranda",
	loadError: "Maaf, ada gangguan saat memuat. Coba muat ulang halaman.",
	audioUnsupported: "Browser ini tidak bisa memutar audio.",
	languageId: "Indonesia",
	languageEn: "English",
} as const;

export type UiKey = keyof typeof id;

const en: Record<UiKey, string> = {
	homeTitle: "What sound is this?",
	homeTagline: "Hear the clip, guess the sound!",
	bestScoreLabel: "Best Score",
	noBestScoreYet: "No Best Score yet — play now!",
	categoriesLabel: "Sound categories",
	howToPlayTitle: "How to play",
	step1: "Listen to the Clip that plays automatically.",
	step2: "Pick 1 of the 4 available guesses.",
	step3: "Answer correctly in a row for a Streak bonus. 10 Rounds, no timer!",
	startChallenge: "Start Challenge",
	challengeTitle: "Challenge",
	roundOf: "Round {current} of {total}",
	scoreLabel: "Score",
	streakLabel: "Streak",
	listen: "Listen",
	play: "Play",
	replay: "Replay",
	chooseAnswer: "What sound is this?",
	correctTitle: "Correct!",
	correctWithAnswer: "Correct! Your answer: {answer}",
	bonusStreak: "Streak {streak} — bonus +1 point!",
	scoreNow: "Score {score}.",
	wrongTitle: "Wrong",
	wrongWithAnswer: "Wrong. The correct answer: {answer}",
	streakReset: "Streak starts over from 0.",
	nextRound: "Continue to Round {round}",
	toResults: "See Results",
	resultsTitle: "Challenge Results",
	finalScoreLabel: "Your final score",
	scoreOutOf: "{score} out of {max}",
	newBestScore: "New Best Score!",
	bestScoreNow: "Best Score on this device: {score}",
	breakdownCorrect: "Correct",
	breakdownBonus: "Streak bonus",
	breakdownWrong: "Wrong",
	playAgain: "Play a New Challenge",
	backHome: "Back to Home",
	loadError: "Sorry, something went wrong while loading. Please reload the page.",
	audioUnsupported: "This browser cannot play audio.",
	languageId: "Indonesia",
	languageEn: "English",
};

export const ui: Record<Locale, Record<UiKey, string>> = { id, en };

const CATEGORY_NAMES: Record<string, Record<Locale, string>> = {
	animals: { id: "Hewan", en: "Animals" },
	tools: { id: "Alat", en: "Tools" },
	nature: { id: "Alam", en: "Nature" },
	vehicles: { id: "Kendaraan", en: "Vehicles" },
};

export function categoryName(locale: Locale, categoryId: string): string {
	return CATEGORY_NAMES[categoryId]?.[locale] ?? categoryId;
}

/** Ambil teks UI dengan interpolasi {param}. Param yang hilang dibiarkan apa adanya. */
export function t(
	locale: Locale,
	key: UiKey,
	params?: Record<string, string | number>,
): string {
	let text = ui[locale][key];
	if (params) {
		for (const [name, value] of Object.entries(params)) {
			text = text.replaceAll(`{${name}}`, String(value));
		}
	}
	return text;
}
