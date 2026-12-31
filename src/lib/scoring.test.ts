import { describe, expect, test } from "bun:test";
import { MAX_SCORE, applyAnswer, initialScoreState } from "./scoring";
import type { ScoreState } from "../types/domain";

function playAnswers(answers: boolean[]): ScoreState {
	let state = initialScoreState();
	for (const answer of answers) {
		state = applyAnswer(state, answer);
	}
	return state;
}

describe("scoring", () => {
	test("awal: semua nol", () => {
		const s = initialScoreState();
		expect(s).toEqual({
			score: 0,
			streak: 0,
			correctCount: 0,
			bonusCount: 0,
			wrongCount: 0,
		});
	});

	test("10 benar berturut-turut = 13 (10 poin + 3 bonus Rentetan)", () => {
		const s = playAnswers(Array(10).fill(true));
		expect(s.score).toBe(13);
		expect(s.correctCount).toBe(10);
		expect(s.bonusCount).toBe(3);
		expect(s.wrongCount).toBe(0);
		expect(s.streak).toBe(10);
	});

	test("bonus hanya di Rentetan 3, 6, 9", () => {
		// 2 benar: belum ada bonus.
		expect(playAnswers([true, true]).score).toBe(2);
		// 3 benar: +1 bonus.
		const s3 = playAnswers([true, true, true]);
		expect(s3.score).toBe(4);
		expect(s3.bonusCount).toBe(1);
		// 6 benar: bonus kedua.
		const s6 = playAnswers(Array(6).fill(true));
		expect(s6.score).toBe(8);
		expect(s6.bonusCount).toBe(2);
	});

	test("salah di Ronde 4 mereset Rentetan; bonus berikutnya butuh 3 benar lagi", () => {
		// R1-3 benar (skor 4, bonus 1), R4 salah (reset), R5-10 benar:
		// 6 poin + bonus di Rentetan-3 (R7) dan Rentetan-6 (R10) => total 12.
		const s = playAnswers([
			true,
			true,
			true,
			false,
			true,
			true,
			true,
			true,
			true,
			true,
		]);
		expect(s.correctCount).toBe(9);
		expect(s.wrongCount).toBe(1);
		expect(s.bonusCount).toBe(3);
		expect(s.score).toBe(12);
		expect(s.streak).toBe(6);
	});

	test("semua salah: skor 0, Rentetan 0", () => {
		const s = playAnswers(Array(10).fill(false));
		expect(s.score).toBe(0);
		expect(s.streak).toBe(0);
		expect(s.wrongCount).toBe(10);
	});

	test("skor tidak pernah melebihi 13", () => {
		// 30 jawaban benar berturut-turut (di luar 10 Ronde sekalipun).
		const s = playAnswers(Array(30).fill(true));
		expect(s.score).toBeLessThanOrEqual(MAX_SCORE);
		expect(s.score).toBe(13);
	});

	test("applyAnswer tidak memutasi state lama", () => {
		const before = initialScoreState();
		const after = applyAnswer(before, true);
		expect(before.score).toBe(0);
		expect(after.score).toBe(1);
	});
});
