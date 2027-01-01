import type { Category, Challenge, Clip, Locale, Rng, ScoreState } from "../types/domain";
import { buildChallenge } from "./challenge";
import {
	applyAnswer,
	initialScoreState,
	type ScoreSummary,
	summarizeScore,
} from "./scoring";

/** Hasil satu Tebakan pada satu Ronde. */
export interface AnswerOutcome {
	selectedClipId: string;
	correctClipId: string;
	isCorrect: boolean;
	bonus: boolean;
	scoreAfter: ScoreState;
}

/** State satu Tantangan yang sedang berjalan (hidup di memori). */
export interface ChallengeSession {
	challenge: Challenge;
	currentIndex: number;
	scoreState: ScoreState;
	outcome: AnswerOutcome | null;
}

/** Ringkasan akhir Tantangan untuk layar Hasil. */
export interface RoundResult extends ScoreSummary {
	totalRounds: number;
}

export function createSession(
	clips: readonly Clip[],
	categories: readonly Category[],
	locale: Locale,
	rng: Rng = Math.random,
): ChallengeSession {
	return {
		challenge: buildChallenge(clips, categories, locale, rng),
		currentIndex: 0,
		scoreState: initialScoreState(),
		outcome: null,
	};
}

/**
 * Terapkan satu Tebakan pada Ronde aktif. Tebakan kedua pada Ronde yang sama
 * diabaikan. Bonus diberikan saat Rentetan mencapai kelipatan 3 (3/6/9).
 */
export function answerRound(
	session: ChallengeSession,
	optionClipId: string,
): ChallengeSession {
	if (session.outcome) return session;

	const round = session.challenge.rounds[session.currentIndex];
	const isCorrect = optionClipId === round.correctOptionId;
	const scoreAfter = applyAnswer(session.scoreState, isCorrect);
	const bonus = isCorrect && scoreAfter.streak % 3 === 0;

	return {
		...session,
		scoreState: scoreAfter,
		outcome: {
			selectedClipId: optionClipId,
			correctClipId: round.correctOptionId,
			isCorrect,
			bonus,
			scoreAfter,
		},
	};
}

export function isLastRound(session: ChallengeSession): boolean {
	return session.currentIndex >= session.challenge.rounds.length - 1;
}

/** Lanjut ke Ronde berikutnya. Tidak berlaku sebelum menjawab atau di Ronde terakhir. */
export function advanceRound(session: ChallengeSession): ChallengeSession {
	if (!session.outcome || isLastRound(session)) return session;
	return {
		...session,
		currentIndex: session.currentIndex + 1,
		outcome: null,
	};
}

export function summarizeSession(session: ChallengeSession): RoundResult {
	return {
		...summarizeScore(session.scoreState),
		totalRounds: session.challenge.rounds.length,
	};
}

/** Hasil satu langkah transisi sesi (aman untuk klik beruntun). */
export interface SessionStep {
	session: ChallengeSession | null;
	/** true bila langkah diterima/diproses. */
	accepted: boolean;
	/** Ringkasan akhir hanya pada langkah yang menyelesaikan Ronde terakhir. */
	finished: RoundResult | null;
}

/**
 * Terima satu Tebakan secara idempoten. Tebakan kedua pada Ronde yang sama
 * (termasuk dua klik dalam satu tick) ditolak dengan accepted=false.
 */
export function submitAnswer(
	session: ChallengeSession | null,
	optionClipId: string,
): SessionStep {
	if (!session || session.outcome) {
		return { session, accepted: false, finished: null };
	}
	const next = answerRound(session, optionClipId);
	if (next === session) {
		return { session, accepted: false, finished: null };
	}
	return { session: next, accepted: true, finished: null };
}

/**
 * Maju ke Ronde berikutnya atau selesaikan Tantangan secara idempoten.
 * Setelah selesai session menjadi null, sehingga panggilan kedua tidak
 * menghasilkan ringkasan/penyimpanan Skor Terbaik lagi.
 */
export function advanceOrFinish(session: ChallengeSession | null): SessionStep {
	if (!session?.outcome) {
		return { session, accepted: false, finished: null };
	}
	if (!isLastRound(session)) {
		return { session: advanceRound(session), accepted: true, finished: null };
	}
	return { session: null, accepted: true, finished: summarizeSession(session) };
}
