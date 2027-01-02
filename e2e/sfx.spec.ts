import { expect, test } from "./fixtures";
import {
	answerRound,
	BEST_SCORE_KEY,
	COPY,
	getSfxPlayCalls,
	getSfxPlayLog,
	goToNextRound,
	installAudioSpy,
	playChallenge,
	useDeterministicRng,
} from "./helpers";

async function expectSfxAfter(
	page: import("@playwright/test").Page,
	before: number,
	expected: string[],
): Promise<void> {
	await expect
		.poll(async () => (await getSfxPlayCalls(page)).slice(before))
		.toEqual(expected);
}

/**
 * Volume Efek Suara harus tetap sedang (ADR-0024: 0,6–0,7). Rentang ini sengaja
 * dipakai agar toleran terhadap kuantisasi volume browser, mis. WebKitGTK Linux
 * membaca 0.65 sebagai 0.6500052809715271.
 */
function expectSfxVolume(volume: number | undefined): void {
	expect(volume).toBeGreaterThanOrEqual(0.6);
	expect(volume).toBeLessThanOrEqual(0.7);
}

test.describe("sound effects", () => {
	test("home has no SFX; correct, wrong, bonus, and new-best results play mapped SFX", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await installAudioSpy(page);

		const sfxRequests: string[] = [];
		page.on("request", (request) => {
			const url = request.url();
			if (url.includes("/audio/sfx/")) sfxRequests.push(url);
		});

		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await page.waitForTimeout(300);
		expect(sfxRequests).toEqual([]);
		expect(await getSfxPlayCalls(page)).toEqual([]);

		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		// Pra-muat: kelima aset SFX diminta setelah masuk Tantangan.
		await expect
			.poll(() =>
				Promise.resolve([
					...new Set(sfxRequests.map((url) => url.split("/audio/sfx/")[1])),
				]).then((names) => names.sort()),
			)
			.toEqual([
				"bonus.mp3",
				"correct.mp3",
				"new-best.mp3",
				"result.mp3",
				"wrong.mp3",
			]);

		// Ronde 1 benar tanpa bonus -> hanya bunyi benar.
		let before = (await getSfxPlayCalls(page)).length;
		await answerRound(page, "id", 0, true);
		await expectSfxAfter(page, before, ["correct.mp3"]);

		// Ronde 2 salah -> hanya bunyi salah.
		await goToNextRound(page, "id", 0);
		before = (await getSfxPlayCalls(page)).length;
		await answerRound(page, "id", 1, false);
		await expectSfxAfter(page, before, ["wrong.mp3"]);

		// Ronde 3 & 4 benar tanpa bonus (Rentetan 1 & 2) -> hanya bunyi benar.
		for (const roundIndex of [2, 3]) {
			await goToNextRound(page, "id", roundIndex - 1);
			before = (await getSfxPlayCalls(page)).length;
			await answerRound(page, "id", roundIndex, true);
			await expectSfxAfter(page, before, ["correct.mp3"]);
		}

		// Ronde 5 benar, Rentetan 3 -> bonus: bunyi benar + aksen bonus.
		await goToNextRound(page, "id", 3);
		before = (await getSfxPlayCalls(page)).length;
		await answerRound(page, "id", 4, true);
		await expectSfxAfter(page, before, ["correct.mp3", "bonus.mp3"]);
		await expect(page.getByText(COPY.id.bonusBadge, { exact: true })).toBeVisible();

		// Ronde 6..10 benar -> skor akhir 11 (Skor Terbaik baru).
		for (let i = 5; i < 10; i++) {
			await goToNextRound(page, "id", i - 1);
			await answerRound(page, "id", i, true);
		}
		const beforeResult = (await getSfxPlayCalls(page)).length;
		await goToNextRound(page, "id", 9);
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		// Layar Hasil dengan Skor Terbaik baru: bunyi penutup + aksen perayaan.
		await expectSfxAfter(page, beforeResult, ["result.mp3", "new-best.mp3"]);
		await expect(
			page.getByText("Skor Terbaik baru di perangkat ini — 11"),
		).toBeVisible();
		await page.waitForTimeout(250);

		// Bukti pemicu sinkron: play() Hasil terjadi saat masih di /tantangan,
		// sebelum navigate() mengubah URL ke /hasil; volume 0,6–0,7; tidak dobel saat mount.
		let log = await getSfxPlayLog(page);
		expect(log.length).toBe(14);
		for (const entry of log) {
			expectSfxVolume(entry.volume);
		}
		const resultEntries = () =>
			getSfxPlayLog(page).then((entries) =>
				entries.filter(
					(entry) =>
						entry.src.endsWith("/result.mp3") ||
						entry.src.endsWith("/new-best.mp3"),
				),
			);
		expect(
			(await resultEntries()).map((entry) =>
				entry.src.slice(entry.src.lastIndexOf("/") + 1),
			),
		).toEqual(["result.mp3", "new-best.mp3"]);
		for (const entry of await resultEntries()) {
			expect(entry.path).toBe("/tantangan");
			expectSfxVolume(entry.volume);
			expect(entry.currentTime).toBe(0);
		}
		expect(log.filter((entry) => entry.path === "/hasil")).toEqual([]);

		// Toggle bahasa (re-render) tidak memutar ulang bunyi Hasil.
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.getByRole("button", { name: COPY.id.enLabel }).click();
		await expect(
			page.getByRole("heading", { name: COPY.en.resultsTitle }),
		).toBeVisible();
		await page.waitForTimeout(300);
		expect(await getSfxPlayCalls(page)).toEqual([
			"correct.mp3",
			"wrong.mp3",
			"correct.mp3",
			"correct.mp3",
			"correct.mp3",
			"bonus.mp3",
			"correct.mp3",
			"correct.mp3",
			"correct.mp3",
			"bonus.mp3",
			"correct.mp3",
			"correct.mp3",
			"result.mp3",
			"new-best.mp3",
		]);
		expect((await resultEntries()).length).toBe(2);

		// Back/forward ke layar Hasil (objek result sama): tidak menggandakan bunyi.
		await page.getByRole("button", { name: COPY.en.backHome }).click();
		await page.waitForURL((url) => url.pathname === "/");
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await page.goBack();
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.en.resultsTitle }),
		).toBeVisible();
		await page.waitForTimeout(300);
		log = await getSfxPlayLog(page);
		expect(log.length).toBe(14);
		expect(log.filter((entry) => entry.path === "/hasil")).toEqual([]);
		expect((await resultEntries()).length).toBe(2);

		await page.goForward();
		await page.waitForURL((url) => url.pathname === "/");
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await page.goBack();
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.en.resultsTitle }),
		).toBeVisible();
		await page.waitForTimeout(300);
		expect((await getSfxPlayLog(page)).length).toBe(14);
		expect((await resultEntries()).length).toBe(2);
	});

	test("results without a new best play only the closing sound", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await installAudioSpy(page);
		await page.addInitScript((key) => {
			try {
				localStorage.setItem(key, "13");
			} catch {
				// storage diblokir: diuji terpisah
			}
		}, BEST_SCORE_KEY);

		await page.goto("/");
		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await playChallenge(page, "id", Array(10).fill(false));

		const before = (await getSfxPlayCalls(page)).length;
		await goToNextRound(page, "id", 9);
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		await expectSfxAfter(page, before, ["result.mp3"]);
		await page.waitForTimeout(250);
		expect((await getSfxPlayCalls(page)).slice(before)).toEqual([
			"result.mp3",
		]);
		await expect(
			page.getByText("Skor Terbaik di perangkat ini — 13"),
		).toBeVisible();
		await expect(page.getByText(/Skor Terbaik baru/)).toHaveCount(0);

		// Pemicu sinkron di klik "Lihat Hasil": path masih /tantangan, volume 0,6–0,7,
		// tanpa aksen new-best dan tanpa duplikat saat Hasil mount.
		let resultLog = (await getSfxPlayLog(page)).filter((entry) =>
			entry.src.endsWith("/result.mp3"),
		);
		expect(resultLog.length).toBe(1);
		expect(resultLog[0]?.path).toBe("/tantangan");
		expectSfxVolume(resultLog[0]?.volume);
		expect(resultLog[0]?.currentTime).toBe(0);
		expect(
			(await getSfxPlayLog(page)).filter((entry) =>
				entry.src.endsWith("/new-best.mp3"),
			),
		).toEqual([]);

		// Tantangan baru (objek result baru) -> layar Hasil berbunyi lagi tepat sekali.
		await page.getByRole("button", { name: COPY.id.playAgain }).click();
		await page.waitForURL("**/tantangan");
		await playChallenge(page, "id", Array(10).fill(false));
		await goToNextRound(page, "id", 9);
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		await page.waitForTimeout(250);
		resultLog = (await getSfxPlayLog(page)).filter((entry) =>
			entry.src.endsWith("/result.mp3"),
		);
		expect(resultLog.length).toBe(2);
		expect(resultLog.map((entry) => entry.path)).toEqual([
			"/tantangan",
			"/tantangan",
		]);
		expect(
			(await getSfxPlayLog(page)).filter((entry) =>
				entry.src.endsWith("/new-best.mp3"),
			),
		).toEqual([]);
	});

	test("reduced motion still plays SFX", async ({ page }) => {
		await useDeterministicRng(page);
		await installAudioSpy(page);
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		let before = (await getSfxPlayCalls(page)).length;
		await answerRound(page, "id", 0, true);
		await expectSfxAfter(page, before, ["correct.mp3"]);

		await goToNextRound(page, "id", 0);
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(2) }),
		).toBeVisible();
		before = (await getSfxPlayCalls(page)).length;
		await answerRound(page, "id", 1, false);
		await expectSfxAfter(page, before, ["wrong.mp3"]);
	});

	test("rejected or throwing SFX play is silent and never blocks feedback or CTA", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		const consoleErrors: string[] = [];
		page.on("console", (message) => {
			if (message.type() === "error") consoleErrors.push(message.text());
		});
		await page.addInitScript(() => {
			const w = window as unknown as { __wsitSfxAttempts?: string[] };
			w.__wsitSfxAttempts = [];
			const originalPlay = HTMLMediaElement.prototype.play;
			HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
				const src = this.src;
				if (src.includes("/audio/sfx/")) {
					w.__wsitSfxAttempts?.push(src);
					if (src.includes("correct.mp3")) {
						return Promise.reject(
							new DOMException("play() blocked", "NotAllowedError"),
						);
					}
					if (src.includes("wrong.mp3")) {
						return Promise.reject(
							new DOMException("unsupported", "NotSupportedError"),
						);
					}
					if (src.includes("bonus.mp3")) {
						throw new DOMException("sync failure", "InvalidStateError");
					}
					return Promise.reject(new DOMException("blocked", "NotAllowedError"));
				}
				return originalPlay.call(this);
			};
		});

		await page.goto("/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		// Ronde 1 benar (play ditolak), Ronde 2 salah (NotSupportedError),
		// Ronde 3..5 benar -> Ronde 5 bonus (play ditolak + bonus melempar sinkron).
		await answerRound(page, "id", 0, true);
		await goToNextRound(page, "id", 0);
		await answerRound(page, "id", 1, false);
		for (const roundIndex of [2, 3, 4]) {
			await goToNextRound(page, "id", roundIndex - 1);
			await answerRound(page, "id", roundIndex, true);
		}
		await expect(page.locator("output")).toContainText("bonus +1 poin!");
		await expect(
			page.getByRole("button", { name: COPY.id.next(6) }),
		).toBeVisible();
		await goToNextRound(page, "id", 4);
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(6) }),
		).toBeVisible();

		expect(consoleErrors).toEqual([]);
		expect(
			await page.evaluate(
				() =>
					(window as unknown as { __wsitSfxAttempts?: string[] })
						.__wsitSfxAttempts?.length ?? 0,
			),
		).toBe(6);
		await expect(page.getByText(COPY.id.loadFailedCaption)).toHaveCount(0);
	});

	test("Audio undefined is ignored silently; game flow still works", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		const consoleErrors: string[] = [];
		page.on("console", (message) => {
			if (message.type() === "error") consoleErrors.push(message.text());
		});
		await page.addInitScript(() => {
			Object.defineProperty(window, "Audio", {
				configurable: true,
				value: undefined,
			});
		});

		await page.goto("/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();
		await answerRound(page, "id", 0, true);
		await expect(
			page.getByRole("button", { name: COPY.id.next(2) }),
		).toBeVisible();
		await goToNextRound(page, "id", 0);
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(2) }),
		).toBeVisible();
		expect(consoleErrors).toEqual([]);
	});
});
