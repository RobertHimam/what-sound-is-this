import type { ScoreState } from "../types/domain";

export const MAX_SCORE = 13;
export const TOTAL_ROUNDS = 10;

export function initialScoreState(): ScoreState {
	return { score: 0, streak: 0, correctCount: 0, bonusCount: 0, wrongCount: 0 };
}

/**
 * Terapkan satu Tebakan ke state Skor.
 * Benar: +1 poin, Rentetan +1; bila Rentetan mencapai kelipatan 3
 * (3, 6, 9) dapat +1 bonus. Salah: Rentetan reset ke 0.
 * Skor tidak pernah melebihi MAX_SCORE (13).
 */
export function applyAnswer(state: ScoreState, isCorrect: boolean): ScoreState {
	if (!isCorrect) {
		return {
			...state,
			streak: 0,
			wrongCount: state.wrongCount + 1,
		};
	}

	const streak = state.streak + 1;
	const gainedBonus = streak % 3 === 0;
	const score = Math.min(
		MAX_SCORE,
		state.score + 1 + (gainedBonus ? 1 : 0),
	);

	return {
		score,
		streak,
		correctCount: state.correctCount + 1,
		bonusCount: state.bonusCount + (gainedBonus ? 1 : 0),
		wrongCount: state.wrongCount,
	};
}

/** Ringkasan akhir Tantangan untuk layar Hasil. */
export interface ScoreSummary {
	score: number;
	maxScore: number;
	correctCount: number;
	bonusCount: number;
	wrongCount: number;
}

export function summarizeScore(state: ScoreState): ScoreSummary {
	return {
		score: state.score,
		maxScore: MAX_SCORE,
		correctCount: state.correctCount,
		bonusCount: state.bonusCount,
		wrongCount: state.wrongCount,
	};
}
