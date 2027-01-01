import type {
	Category,
	Challenge,
	Clip,
	Locale,
	Rng,
	Round,
} from "../types/domain";
import { TOTAL_ROUNDS } from "./scoring";

export const OPTIONS_PER_ROUND = 4;

function shuffle<T>(items: readonly T[], rng: Rng): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

/**
 * Katalog valid bila: tidak ada id Clip duplikat, setiap Clip menunjuk ke
 * Kategori yang ada, dan tiap Kategori punya >= 4 label jawaban unik per
 * locale (id dan en) agar 3 Pengecoh selalu tersedia tanpa label ganda.
 * Melempar Error yang deskriptif bila tidak valid.
 */
export function validateCatalog(
	clips: readonly Clip[],
	categories: readonly Category[],
): void {
	const categoryIds = new Set(categories.map((c) => c.id));

	const clipIds = new Set<string>();
	for (const clip of clips) {
		if (clipIds.has(clip.id)) {
			throw new Error(`Duplicate clip id: ${clip.id}`);
		}
		clipIds.add(clip.id);
		if (!categoryIds.has(clip.categoryId)) {
			throw new Error(
				`Clip ${clip.id} references unknown category: ${clip.categoryId}`,
			);
		}
	}

	for (const category of categories) {
		const inCategory = clips.filter((c) => c.categoryId === category.id);
		for (const locale of ["id", "en"] as const) {
			const labels = new Set<string>();
			for (const clip of inCategory) {
				const label = clip.answer[locale].trim().toLowerCase();
				if (labels.has(label)) {
					throw new Error(
						`Duplicate answer label (${locale}) in category ${category.id}: ${clip.answer[locale]}`,
					);
				}
				labels.add(label);
			}
			if (labels.size < OPTIONS_PER_ROUND) {
				throw new Error(
					`Category ${category.id} has ${labels.size} unique ${locale} answers; ${OPTIONS_PER_ROUND} required`,
				);
			}
		}
	}
}

/**
 * Bentuk satu Tantangan: 10 Clip unik acak lintas Kategori (urutan acak),
 * tiap Ronde berisi 1 jawaban benar + 3 Pengecoh dari Kategori yang sama
 * dengan label dalam locale aktif, urutan opsi diacak.
 * rng dapat diinjeksi untuk test yang deterministik.
 */
export function buildChallenge(
	clips: readonly Clip[],
	categories: readonly Category[],
	locale: Locale,
	rng: Rng = Math.random,
): Challenge {
	validateCatalog(clips, categories);
	if (clips.length < TOTAL_ROUNDS) {
		throw new Error(
			`Catalog has ${clips.length} clips; ${TOTAL_ROUNDS} required per challenge`,
		);
	}

	const picked = shuffle(clips, rng).slice(0, TOTAL_ROUNDS);

	const rounds: Round[] = picked.map((clip) => {
		const distractors = shuffle(
			clips.filter(
				(c) => c.categoryId === clip.categoryId && c.id !== clip.id,
			),
			rng,
		).slice(0, OPTIONS_PER_ROUND - 1);

		const options = shuffle(
			[
				{ clipId: clip.id, label: clip.answer[locale], isCorrect: true },
				...distractors.map((d) => ({
					clipId: d.id,
					label: d.answer[locale],
					isCorrect: false,
				})),
			],
			rng,
		);

		return {
			clipId: clip.id,
			categoryId: clip.categoryId,
			options,
			correctOptionId: clip.id,
		};
	});

	return { rounds };
}
