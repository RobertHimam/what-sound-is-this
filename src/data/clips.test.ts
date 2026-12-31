import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { validateCatalog } from "../lib/challenge";
import { categories, clips } from "./clips";

const PUBLIC_DIR = join(import.meta.dir, "../../public");
const MAX_BYTES = 150 * 1024;
const ALLOWED_LICENSE = /^(CC0|Public domain)\b/i;

describe("katalog Klip Suara", () => {
	test("jumlah 30–50 Klip dan 10 per Kategori", () => {
		expect(clips.length).toBeGreaterThanOrEqual(30);
		expect(clips.length).toBeLessThanOrEqual(50);
		for (const category of categories) {
			const count = clips.filter((c) => c.categoryId === category.id).length;
			expect(count).toBe(10);
		}
	});

	test("lolos validateCatalog (ID unik, Kategori dikenal, >= 4 jawaban unik)", () => {
		expect(() => validateCatalog(clips, categories)).not.toThrow();
	});

	test("setiap Kategori punya label id & en yang tidak kosong", () => {
		for (const category of categories) {
			expect(category.name.id.trim().length).toBeGreaterThan(0);
			expect(category.name.en.trim().length).toBeGreaterThan(0);
		}
	});

	test("setiap Klip punya label id & en unik dalam Kategorinya", () => {
		for (const category of categories) {
			const inCategory = clips.filter((c) => c.categoryId === category.id);
			const idLabels = inCategory.map((c) => c.answer.id.trim().toLowerCase());
			const enLabels = inCategory.map((c) => c.answer.en.trim().toLowerCase());
			for (const clip of inCategory) {
				expect(clip.answer.id.trim().length).toBeGreaterThan(0);
				expect(clip.answer.en.trim().length).toBeGreaterThan(0);
			}
			expect(new Set(idLabels).size).toBe(inCategory.length);
			expect(new Set(enLabels).size).toBe(inCategory.length);
		}
	});

	test("setiap Klip punya audioFile yang ada, <= 150 KB, dan ekstensi .mp3", () => {
		for (const clip of clips) {
			expect(clip.audioFile.startsWith("/audio/")).toBe(true);
			expect(clip.audioFile.endsWith(".mp3")).toBe(true);
			const filePath = join(PUBLIC_DIR, clip.audioFile);
			expect(existsSync(filePath)).toBe(true);
			const size = statSync(filePath).size;
			expect(size).toBeGreaterThan(0);
			expect(size).toBeLessThanOrEqual(MAX_BYTES);
		}
	});

	test("setiap Klip punya sumber Commons yang valid dan lisensi CC0/public domain", () => {
		for (const clip of clips) {
			expect(clip.source).toMatch(
				/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
			);
			expect(clip.license).toMatch(ALLOWED_LICENSE);
		}
	});

	test("tidak ada file audio yatim di public/audio", () => {
		const referenced = new Set(
			clips.map((c) => c.audioFile.replace(/^\/audio\//, "")),
		);
		const dir = join(PUBLIC_DIR, "audio");
		const files = [...new Bun.Glob("*.mp3").scanSync(dir)];
		expect(new Set(files)).toEqual(referenced);
	});
});
