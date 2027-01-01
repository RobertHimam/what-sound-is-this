import { describe, expect, test } from "bun:test";
import { buildChallenge, validateCatalog } from "./challenge";
import type { Category, Clip } from "../types/domain";

// RNG deterministik (mulberry32) agar test stabil.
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

function makeClips(perCategory: number): Clip[] {
	const clips: Clip[] = [];
	for (const category of categories) {
		for (let i = 1; i <= perCategory; i++) {
			clips.push({
				id: `${category.id}-${i}`,
				categoryId: category.id,
				answer: { id: `${category.id} ${i}`, en: `${category.id} ${i} en` },
				audioFile: `/audio/${category.id}-${i}.mp3`,
				source: "https://example.invalid/test",
				license: "CC0 (test fixture)",
			});
		}
	}
	return clips;
}

const clips = makeClips(10);

describe("buildChallenge", () => {
	test("selalu 10 Ronde dengan 10 Clip unik", () => {
		const challenge = buildChallenge(clips, categories, "id", seededRng(42));
		expect(challenge.rounds).toHaveLength(10);
		const ids = challenge.rounds.map((r) => r.clipId);
		expect(new Set(ids).size).toBe(10);
	});

	test("tiap Ronde: 4 opsi, tepat 1 benar, label sesuai locale", () => {
		const challenge = buildChallenge(clips, categories, "en", seededRng(7));
		for (const round of challenge.rounds) {
			expect(round.options).toHaveLength(4);
			const correct = round.options.filter((o) => o.isCorrect);
			expect(correct).toHaveLength(1);
			expect(correct[0].clipId).toBe(round.correctOptionId);
			expect(correct[0].label).toContain("en");
		}
	});

	test("Pengecoh selalu dari Kategori yang sama dengan jawaban benar", () => {
		const challenge = buildChallenge(clips, categories, "id", seededRng(99));
		const byId = new Map(clips.map((c) => [c.id, c]));
		for (const round of challenge.rounds) {
			const categoryId = byId.get(round.clipId)?.categoryId;
			for (const option of round.options) {
				expect(byId.get(option.clipId)?.categoryId).toBe(categoryId);
			}
		}
	});

	test("RNG sama menghasilkan Tantangan sama (deterministik)", () => {
		const a = buildChallenge(clips, categories, "id", seededRng(1));
		const b = buildChallenge(clips, categories, "id", seededRng(1));
		expect(a).toEqual(b);
	});

	test("katalog kurang dari 10 clip untuk satu Tantangan dilempar", () => {
		const few = makeClips(2).slice(0, 8);
		// Isi ulang agar tiap kategori punya >= 4 untuk lolos validasi awal,
		// tetapi total < 10 tetap harus gagal di pembentukan Tantangan.
		const small: Clip[] = [];
		for (const category of categories) {
			small.push(
				...makeClips(4).filter((c) => c.categoryId === category.id),
			);
		}
		expect(small.length).toBe(16);
		expect(few.length).toBe(8);
		expect(() =>
			buildChallenge(small.slice(0, 9), categories, "id", seededRng(3)),
		).toThrow();
	});
});

describe("validateCatalog", () => {
	test("katalog valid lolos", () => {
		expect(() => validateCatalog(clips, categories)).not.toThrow();
	});

	test("Kategori dengan < 4 jawaban unik gagal validasi", () => {
		// Sisakan tepat 3 clip animals -> validasi harus gagal.
		const fewer = clips.filter(
			(c) =>
				c.categoryId !== "animals" ||
				["animals-1", "animals-2", "animals-3"].includes(c.id),
		);
		expect(() => validateCatalog(fewer, categories)).toThrow(/animals/);
	});

	test("id Clip duplikat gagal validasi", () => {
		const dup = [...clips, { ...clips[0] }];
		expect(() => validateCatalog(dup, categories)).toThrow(/Duplicate/);
	});

	test("Clip dengan categoryId tak dikenal gagal validasi", () => {
		const bad: Clip[] = [
			...clips,
			{
				id: "x-1",
				categoryId: "unknown",
				answer: { id: "x", en: "x" },
				audioFile: "/audio/x.mp3",
				source: "https://example.invalid",
				license: "CC0",
			},
		];
		expect(() => validateCatalog(bad, categories)).toThrow(/unknown/);
	});

	test("label en duplikat dalam satu Kategori gagal validasi", () => {
		const dupEn = clips.map((clip) =>
			clip.id === "animals-2"
				? { ...clip, answer: { ...clip.answer, en: "animals 1 en" } }
				: clip,
		);
		expect(() => validateCatalog(dupEn, categories)).toThrow(/Duplicate answer label \(en\)/);
	});

	test("label id duplikat (beda kapital/spasi) gagal validasi", () => {
		const dupId = clips.map((clip) =>
			clip.id === "animals-2"
				? { ...clip, answer: { ...clip.answer, id: "  ANIMALS 1 " } }
				: clip,
		);
		expect(() => validateCatalog(dupId, categories)).toThrow(/Duplicate answer label \(id\)/);
	});

	test("label opsi tiap Ronde unik untuk locale id dan en", () => {
		for (const locale of ["id", "en"] as const) {
			const challenge = buildChallenge(clips, categories, locale, seededRng(11));
			for (const round of challenge.rounds) {
				const labels = round.options.map((o) => o.label.trim().toLowerCase());
				expect(new Set(labels).size).toBe(labels.length);
			}
		}
	});
});
