import { describe, expect, test } from "bun:test";
import type { Category, Clip } from "../types/domain";
import {
	advanceOrFinish,
	advanceRound,
	answerRound,
	createSession,
	isLastRound,
	submitAnswer,
	summarizeSession,
} from "./session";

function seededRng(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const categories: Category[] = [
	{ id: "animals", name: { id: "Hewan", en: "Animals" } },
	{ id: "tools", name: { id: "Alat", en: "Tools" } },
	{ id: "nature", name: { id: "Alam", en: "Nature" } },
	{ id: "vehicles", name: { id: "Kendaraan", en: "Vehicles" } },
];

const clips: Clip[] = categories.flatMap((category) =>
	Array.from({ length: 10 }, (_, i) => ({
		id: `${category.id}-${i + 1}`,
		categoryId: category.id,
		answer: {
			id: `${category.id} ${i + 1}`,
			en: `${category.id} ${i + 1} en`,
		},
		audioFile: `/audio/${category.id}-${i + 1}.mp3`,
		source: "https://example.invalid/test",
		license: "CC0 (test fixture)",
	})),
);

function session() {
	return createSession(clips, categories, "id", seededRng(42));
}

function answerCurrent(s: ReturnType<typeof session>, correct: boolean) {
	const round = s.challenge.rounds[s.currentIndex];
	const option = correct
		? round.options.find((o) => o.isCorrect)
		: round.options.find((o) => !o.isCorrect);
	if (!option) throw new Error("option missing");
	return answerRound(s, option.clipId);
}

describe("session Tantangan", () => {
	test("sesi baru: 10 Ronde, Skor 0, belum ada outcome", () => {
		const s = session();
		expect(s.challenge.rounds).toHaveLength(10);
		expect(s.currentIndex).toBe(0);
		expect(s.scoreState).toEqual({
			score: 0,
			streak: 0,
			correctCount: 0,
			bonusCount: 0,
			wrongCount: 0,
		});
		expect(s.outcome).toBeNull();
	});

	test("jawaban benar: +1 poin, Rentetan +1, outcome mencatat jawaban benar", () => {
		const s = answerCurrent(session(), true);
		const round = s.challenge.rounds[0];
		expect(s.scoreState.score).toBe(1);
		expect(s.scoreState.streak).toBe(1);
		expect(s.outcome?.isCorrect).toBe(true);
		expect(s.outcome?.bonus).toBe(false);
		expect(s.outcome?.correctClipId).toBe(round.correctOptionId);
		expect(s.outcome?.selectedClipId).toBe(round.correctOptionId);
	});

	test("jawaban salah: Skor tetap, Rentetan reset ke 0", () => {
		let s = answerCurrent(session(), true);
		s = advanceRound(s);
		s = answerCurrent(s, false);
		expect(s.scoreState.score).toBe(1);
		expect(s.scoreState.streak).toBe(0);
		expect(s.scoreState.wrongCount).toBe(1);
		expect(s.outcome?.isCorrect).toBe(false);
		expect(s.outcome?.bonus).toBe(false);
	});

	test("Tebakan kedua pada Ronde yang sama diabaikan", () => {
		const first = answerCurrent(session(), true);
		const second = answerRound(first, "animals-1");
		expect(second).toBe(first);
		expect(second.scoreState.score).toBe(1);
	});

	test("bonus +1 didapat saat Rentetan mencapai 3", () => {
		let s = session();
		s = answerCurrent(s, true);
		s = advanceRound(s);
		s = answerCurrent(s, true);
		s = advanceRound(s);
		const before = s.scoreState.score;
		s = answerCurrent(s, true);
		expect(s.scoreState.streak).toBe(3);
		expect(s.scoreState.score).toBe(before + 2);
		expect(s.outcome?.bonus).toBe(true);
		expect(s.scoreState.bonusCount).toBe(1);
	});

	test("advanceRound diabaikan sebelum menjawab, dan membersihkan outcome setelah menjawab", () => {
		const fresh = session();
		expect(advanceRound(fresh)).toBe(fresh);
		const answered = answerCurrent(fresh, true);
		const next = advanceRound(answered);
		expect(next.currentIndex).toBe(1);
		expect(next.outcome).toBeNull();
	});

	test("Ronde terakhir: isLastRound true dan advanceRound tidak maju", () => {
		let s = session();
		for (let i = 0; i < 9; i++) {
			s = advanceRound(answerCurrent(s, true));
		}
		expect(s.currentIndex).toBe(9);
		expect(isLastRound(s)).toBe(true);
		const last = answerCurrent(s, true);
		expect(advanceRound(last)).toBe(last);
	});

	test("summarizeSession: 10 benar beruntun -> Skor 10+3 bonus = 13", () => {
		let s = session();
		for (let i = 0; i < 10; i++) {
			s = answerCurrent(s, true);
			if (!isLastRound(s)) s = advanceRound(s);
		}
		const result = summarizeSession(s);
		expect(result).toEqual({
			score: 13,
			maxScore: 13,
			correctCount: 10,
			bonusCount: 3,
			wrongCount: 0,
			totalRounds: 10,
		});
	});
});

describe("transisi idempoten (klik beruntun)", () => {
	test("submitAnswer menolak tebakan kedua pada Ronde yang sama", () => {
		const s = session();
		const first = submitAnswer(s, s.challenge.rounds[0].correctOptionId);
		expect(first.accepted).toBe(true);
		expect(first.finished).toBeNull();
		const second = submitAnswer(first.session, "animals-1");
		expect(second.accepted).toBe(false);
		expect(second.session).toBe(first.session);
	});

	test("submitAnswer pada sesi null ditolak", () => {
		expect(submitAnswer(null, "animals-1")).toEqual({
			session: null,
			accepted: false,
			finished: null,
		});
	});

	test("advanceOrFinish idempoten: klik ganda di Ronde terakhir hanya selesai sekali", () => {
		let s = session();
		for (let i = 0; i < 9; i++) {
			s = advanceRound(answerCurrent(s, true));
		}
		s = answerCurrent(s, true);
		const first = advanceOrFinish(s);
		expect(first.accepted).toBe(true);
		expect(first.session).toBeNull();
		expect(first.finished?.score).toBe(13);
		const second = advanceOrFinish(first.session);
		expect(second.accepted).toBe(false);
		expect(second.finished).toBeNull();
	});

	test("advanceOrFinish di Ronde non-terakhir maju tanpa ringkasan", () => {
		const answered = answerCurrent(session(), true);
		const step = advanceOrFinish(answered);
		expect(step.accepted).toBe(true);
		expect(step.finished).toBeNull();
		expect(step.session?.currentIndex).toBe(1);
		expect(step.session?.outcome).toBeNull();
	});

	test("advanceOrFinish sebelum menjawab ditolak", () => {
		const fresh = session();
		expect(advanceOrFinish(fresh)).toEqual({
			session: fresh,
			accepted: false,
			finished: null,
		});
	});
});
