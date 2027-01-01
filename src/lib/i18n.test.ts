import { describe, expect, test } from "bun:test";
import { categoryName, t, ui } from "./i18n";

describe("i18n", () => {
	test("kedua locale punya kunci yang sama", () => {
		expect(Object.keys(ui.en).sort()).toEqual(Object.keys(ui.id).sort());
	});

	test("semua nilai non-kosong di kedua bahasa", () => {
		for (const locale of ["id", "en"] as const) {
			for (const value of Object.values(ui[locale])) {
				expect(value.length).toBeGreaterThan(0);
			}
		}
	});

	test("interpolasi parameter", () => {
		expect(t("id", "roundOf", { current: 3, total: 10 })).toBe(
			"Ronde 3 dari 10",
		);
		expect(t("en", "roundOf", { current: 3, total: 10 })).toBe(
			"Round 3 of 10",
		);
	});

	test("caption gagal muat & meta mengikuti locale", () => {
		expect(t("id", "audioLoadFailed")).toContain("Klip gagal dimuat");
		expect(t("en", "audioLoadFailed")).toContain("Clip failed to load");
		expect(t("id", "metaTitle")).not.toBe(t("en", "metaTitle"));
		expect(t("id", "metaDescription")).not.toBe(t("en", "metaDescription"));
	});

	test("nama kategori dalam dua bahasa", () => {
		expect(categoryName("id", "animals")).toBe("Hewan");
		expect(categoryName("en", "vehicles")).toBe("Vehicles");
		expect(categoryName("id", "unknown-x")).toBe("unknown-x");
	});
});
