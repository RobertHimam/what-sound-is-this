export type Locale = "id" | "en";

export interface Category {
	id: string;
	name: Record<Locale, string>;
}

export interface Clip {
	id: string;
	categoryId: string;
	answer: Record<Locale, string>;
	audioFile: string;
	source: string;
	license: string;
}

export interface RoundOption {
	clipId: string;
	label: string;
	isCorrect: boolean;
}

export interface Round {
	clipId: string;
	categoryId: string;
	options: RoundOption[];
	correctOptionId: string;
}

export interface Challenge {
	rounds: Round[];
}

/** Skor, Rentetan, dan hitungan benar/bonus/salah selama satu Tantangan. */
export interface ScoreState {
	score: number;
	streak: number;
	correctCount: number;
	bonusCount: number;
	wrongCount: number;
}

export type Rng = () => number;
