import { expect, test } from "./fixtures";
import {
	BEST_SCORE_KEY,
	bestScoreCard,
	COPY,
	expectedChallenge,
	goToNextRound,
	installAudioSpy,
	getPlayCalls,
	LOCALE_KEY,
	optionGroup,
	playChallenge,
	scoreSlot,
	useDeterministicRng,
} from "./helpers";

test.describe("locale", () => {
	test("language toggle persists after reload and localizes challenge + meta", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.goto("/");

		// Default Indonesia.
		await expect(page.locator("html")).toHaveAttribute("lang", "id");
		await expect(page).toHaveTitle(COPY.id.metaTitle);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			"content",
			COPY.id.metaDescription,
		);

		// Ganti ke English.
		await page.getByRole("button", { name: COPY.id.enLabel }).click();
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await expect(page.locator("html")).toHaveAttribute("lang", "en");
		await expect(page).toHaveTitle(COPY.en.metaTitle);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			"content",
			COPY.en.metaDescription,
		);
		await expect(
			page.getByRole("button", { name: COPY.en.enLabel }),
		).toHaveAttribute("aria-pressed", "true");
		expect(
			await page.evaluate((key) => localStorage.getItem(key), LOCALE_KEY),
		).toBe("en");

		// Tetap English setelah reload.
		await page.reload();
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await expect(page.locator("html")).toHaveAttribute("lang", "en");
		await expect(page).toHaveTitle(COPY.en.metaTitle);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			"content",
			COPY.en.metaDescription,
		);

		// Tantangan memakai label English dan meta tetap English.
		await page.getByRole("button", { name: COPY.en.start }).click();
		await page.waitForURL("**/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.en.round(1) }),
		).toBeVisible();
		await expect(page).toHaveTitle(COPY.en.metaTitle);
		const round = expectedChallenge("en")[0];
		for (const label of round.optionLabels) {
			await expect(
				optionGroup(page, "en").getByRole("button", {
					name: label,
					exact: true,
				}),
			).toBeVisible();
		}

		// Kembali ke Indonesia.
		await page.goto("/");
		await page.getByRole("button", { name: COPY.id.idLabel }).click();
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await expect(page).toHaveTitle(COPY.id.metaTitle);
		expect(
			await page.evaluate((key) => localStorage.getItem(key), LOCALE_KEY),
		).toBe("id");
	});

	test("English full challenge reaches localized result screen", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.addInitScript((key) => {
			try {
				localStorage.setItem(key, "en");
			} catch {
				// storage diblokir: diuji terpisah
			}
		}, LOCALE_KEY);
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await page.getByRole("button", { name: COPY.en.start }).click();
		await page.waitForURL("**/tantangan");
		await playChallenge(page, "en", Array(10).fill(true));
		await page.getByRole("button", { name: COPY.en.toResults }).click();
		await page.waitForURL("**/hasil");

		await expect(
			page.getByRole("heading", { name: COPY.en.resultsTitle }),
		).toBeVisible();
		await expect(
			page.getByText("You guessed 10 of 10 sounds correctly."),
		).toBeVisible();
		await expect(scoreSlot(page)).toHaveText("13");
		await expect(
			page.getByText("New Best Score on this device — 13"),
		).toBeVisible();
		await expect(
			page.getByText("New Best Score: 13").first(),
		).toBeVisible();
		await expect(page.getByText("Correct guesses × 10")).toBeVisible();
		await expect(page.getByText("Streak bonus × 3")).toBeVisible();
		await expect(page.getByText("Wrong guesses × 0")).toBeVisible();
		expect(
			await page.evaluate((key) => localStorage.getItem(key), BEST_SCORE_KEY),
		).toBe("13");

		await page.getByRole("button", { name: COPY.en.playAgain }).click();
		await page.waitForURL("**/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.en.round(1) }),
		).toBeVisible();

		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await expect(bestScoreCard(page, "en")).toContainText("13");
	});
});

test.describe("audio", () => {
	test("replay restarts the round clip and play/pause toggles state", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await installAudioSpy(page);
		await page.goto("/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();
		const round = expectedChallenge("id")[0];

		// Autoplay bisa diblokir di headless; pastikan mulai dari keadaan diam.
		const pauseBtn = page.locator(
			`button[aria-label="${COPY.id.pauseAudio}"]`,
		);
		if ((await pauseBtn.count()) > 0) await pauseBtn.click();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"false",
		);

		const before = (await getPlayCalls(page)).length;
		await page.getByRole("button", { name: COPY.id.replayAudio }).click();
		await expect(
			page.locator(`button[aria-label="${COPY.id.pauseAudio}"]`),
		).toBeVisible();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"true",
		);
		await expect(page.getByText(COPY.id.playingCaption)).toBeVisible();
		const calls = await getPlayCalls(page);
		expect(calls.length).toBeGreaterThan(before);
		expect(calls.at(-1)).toContain(round.audioFile);

		// Jeda lewat tombol putar utama.
		await page
			.locator(`button[aria-label="${COPY.id.pauseAudio}"]`)
			.click();
		await expect(
			page.locator(`button[aria-label="${COPY.id.playAudio}"]`),
		).toBeVisible();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"false",
		);
	});

	test("blocked autoplay shows Putar fallback and manual play works", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.addInitScript(() => {
			const w = window as unknown as { __wsitPlayAttempts?: number };
			w.__wsitPlayAttempts = 0;
			const originalPlay = HTMLMediaElement.prototype.play;
			HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
				w.__wsitPlayAttempts = (w.__wsitPlayAttempts ?? 0) + 1;
				if (w.__wsitPlayAttempts === 1) {
					return Promise.reject(
						new DOMException(
							"play() failed because the user didn't interact with the document first.",
							"NotAllowedError",
						),
					);
				}
				return originalPlay.call(this);
			};
		});
		await page.goto("/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		// Autoplay ditolak -> tombol Putar + caption ajakan, bukan pesan error.
		await expect(
			page.getByRole("button", { name: COPY.id.playAudio }),
		).toBeVisible();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"false",
		);
		await expect(page.getByText(COPY.id.tapPlayCaption)).toBeVisible();
		await expect(page.getByText(COPY.id.loadFailedCaption)).toHaveCount(0);
		expect(
			await page.evaluate(
				() =>
					(window as unknown as { __wsitPlayAttempts?: number })
						.__wsitPlayAttempts,
			),
		).toBe(1);

		// Klik Putar (gestur pengguna) -> percobaan kedua diizinkan.
		await page.getByRole("button", { name: COPY.id.playAudio }).click();
		await expect(
			page.locator(`button[aria-label="${COPY.id.pauseAudio}"]`),
		).toBeVisible();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"true",
		);
		await expect(page.getByText(COPY.id.playingCaption)).toBeVisible();
	});

	test("audio load failure shows 'Klip gagal dimuat' and resets state", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.route("**/audio/*.mp3", (route) =>
			route.fulfill({ status: 404, contentType: "text/plain", body: "" }),
		);
		await page.goto("/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		await expect(page.getByText(COPY.id.loadFailedCaption)).toBeVisible();
		await expect(
			page.getByRole("button", { name: COPY.id.playAudio }),
		).toBeVisible();
		await expect(page.locator(".wave")).toHaveAttribute(
			"data-playing",
			"false",
		);

		// Klik Putar pada klip rusak: tetap fallback, tidak crash.
		await page.getByRole("button", { name: COPY.id.playAudio }).click();
		await expect(page.getByText(COPY.id.loadFailedCaption)).toBeVisible();
		await expect(
			page.getByRole("button", { name: COPY.id.playAudio }),
		).toBeVisible();
	});
});

test.describe("persistence", () => {
	test("refresh mid-challenge keeps best score; /hasil without session redirects home", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.addInitScript((key) => {
			try {
				localStorage.setItem(key, "9");
			} catch {
				// storage diblokir: diuji terpisah
			}
		}, BEST_SCORE_KEY);
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await expect(bestScoreCard(page)).toContainText("9");

		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await answerRoundCorrect(page, 0);
		await page.getByRole("button", { name: COPY.id.next(2) }).click();
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(2) }),
		).toBeVisible();
		await answerRoundWrong(page, 1);

		// Refresh di tengah Tantangan: sesi di memori hilang, Skor Terbaik tetap ada.
		await page.reload();
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();
		await expect(
			page.getByText(COPY.id.score(0), { exact: true }),
		).toBeVisible();
		await expect(
			page.getByText(COPY.id.streak(0), { exact: true }),
		).toBeVisible();
		expect(
			await page.evaluate((key) => localStorage.getItem(key), BEST_SCORE_KEY),
		).toBe("9");

		// /hasil tanpa sesi -> langsung ke Beranda tanpa sempat merender layar Hasil.
		await page.addInitScript(() => {
			const w = window as unknown as { __sawHasil?: boolean };
			w.__sawHasil = false;
			const check = () => {
				if (document.body?.textContent?.includes("Tantangan selesai!")) {
					w.__sawHasil = true;
				}
			};
			new MutationObserver(check).observe(document, {
				childList: true,
				subtree: true,
				characterData: true,
			});
		});
		await page.goto("/hasil");
		await page.waitForURL((url) => url.pathname === "/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toHaveCount(0);
		expect(
			await page.evaluate(
				() => (window as unknown as { __sawHasil?: boolean }).__sawHasil,
			),
		).toBe(false);
		await expect(bestScoreCard(page)).toContainText("9");
	});

	test("lower score does not overwrite best score or show new-best", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.addInitScript((key) => {
			try {
				localStorage.setItem(key, "12");
			} catch {
				// storage diblokir: diuji terpisah
			}
		}, BEST_SCORE_KEY);
		await page.goto("/");
		await expect(bestScoreCard(page)).toContainText("12");

		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await playChallenge(page, "id", Array(10).fill(false));
		await page.getByRole("button", { name: COPY.id.toResults }).click();
		await page.waitForURL("**/hasil");

		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		await expect(scoreSlot(page)).toHaveText("0");
		await expect(
			page.getByText("Skor Terbaik di perangkat ini — 12"),
		).toBeVisible();
		await expect(page.getByText(/Skor Terbaik baru/)).toHaveCount(0);
		expect(
			await page.evaluate((key) => localStorage.getItem(key), BEST_SCORE_KEY),
		).toBe("12");
	});

	test("blocked localStorage does not crash the full flow", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.addInitScript(() => {
			Object.defineProperty(window, "localStorage", {
				configurable: true,
				get() {
					throw new DOMException(
						"The operation is insecure.",
						"SecurityError",
					);
				},
			});
		});
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await expect(bestScoreCard(page)).toContainText("0");

		// Toggle bahasa tetap berfungsi di memori.
		await page.getByRole("button", { name: COPY.id.enLabel }).click();
		await expect(
			page.getByRole("heading", { name: COPY.en.homeTitle }),
		).toBeVisible();
		await page.getByRole("button", { name: COPY.id.idLabel }).click();
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();

		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await playChallenge(page, "id", Array(10).fill(true));
		await page.getByRole("button", { name: COPY.id.toResults }).click();
		await page.waitForURL("**/hasil");

		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		await expect(scoreSlot(page)).toHaveText("13");
		await expect(
			page.getByText("Skor Terbaik baru di perangkat ini — 13"),
		).toBeVisible();

		await page.getByRole("button", { name: COPY.id.playAgain }).click();
		await page.waitForURL("**/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();
	});
});

test.describe("reduced motion", () => {
	test.use({ reducedMotion: "reduce" });

	test("disables idle loops, confetti, shake, and count-up", async ({
		page,
	}) => {
		await useDeterministicRng(page);

		const collectAnimations = () =>
			page.evaluate(() => {
				const names: string[] = [];
				for (const el of document.querySelectorAll("*")) {
					const cs = getComputedStyle(el);
					if (cs.animationName !== "none") {
						names.push(`${el.tagName}.${String(el.className)}:${cs.animationName}`);
					}
					for (const pseudo of ["::before", "::after"] as const) {
						const ps = getComputedStyle(el, pseudo);
						if (ps.animationName !== "none") {
							names.push(`${el.tagName}${pseudo}:${ps.animationName}`);
						}
					}
				}
				return names;
			});

		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		expect(await collectAnimations()).toEqual([]);
		const homeStyles = await page.evaluate(() => {
			const logo = document.querySelector(".logo-mark");
			const wave = document.querySelector(".wave-bar");
			const cta = document.querySelector(".cta-breathe");
			return {
				logo: logo ? getComputedStyle(logo).animationName : "missing",
				wave: wave ? getComputedStyle(wave).animationName : "missing",
				ctaBefore: cta
					? getComputedStyle(cta, "::before").animationName
					: "missing",
			};
		});
		expect(homeStyles).toEqual({
			logo: "none",
			wave: "none",
			ctaBefore: "none",
		});

		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		// Ronde 1 benar: tanpa confetti, pop, atau chip melayang.
		await answerRoundCorrect(page, 0);
		expect(await page.locator(".confetti-piece").count()).toBe(0);
		await page.waitForTimeout(120);
		expect(await page.locator(".confetti-piece").count()).toBe(0);
		const correctState = await page.evaluate(() => {
			const opt = document.querySelector(".opt-correct");
			const cta = document.querySelector(".anim-cta-pop");
			const chip = document.querySelector(".float-chip");
			return {
				opt: opt ? getComputedStyle(opt).animationName : "missing",
				cta: cta ? getComputedStyle(cta).animationName : "missing",
				chipDisplay: chip ? getComputedStyle(chip).display : "missing",
			};
		});
		expect(correctState).toEqual({
			opt: "none",
			cta: "none",
			chipDisplay: "none",
		});
		expect(await collectAnimations()).toEqual([]);

		// Ronde 2 salah: tanpa shake dan tanpa confetti.
		await page.getByRole("button", { name: COPY.id.next(2) }).click();
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(2) }),
		).toBeVisible();
		await answerRoundWrong(page, 1);
		await page.waitForTimeout(80);
		const wrongState = await page.evaluate(() => {
			const wrong = document.querySelector(".opt-wrong");
			return {
				wrongAnimation: wrong
					? getComputedStyle(wrong).animationName
					: "missing",
				confetti: document.querySelectorAll(".confetti-piece").length,
			};
		});
		expect(wrongState).toEqual({ wrongAnimation: "none", confetti: 0 });
		expect(await collectAnimations()).toEqual([]);

		// Ronde 3..10 benar -> skor akhir 11 (1 + 8 benar + 2 bonus).
		await page.getByRole("button", { name: COPY.id.next(3) }).click();
		for (let i = 2; i < 10; i++) {
			await expect(
				page.getByRole("heading", {
					level: 1,
					name: COPY.id.round(i + 1),
				}),
			).toBeVisible();
			await answerRoundCorrect(page, i);
			await goToNextRound(page, "id", i);
		}
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		// Count-up mati: angka final sudah tampil sejak render pertama (bukan 0 -> 11).
		// Dicek langsung, bukan lewat timeout pendek, agar tidak rapuh di runner CI yang lambat.
		expect(await scoreSlot(page).textContent()).toBe("11");

		expect(await page.locator(".confetti-piece").count()).toBe(0);
		await page.waitForTimeout(120);
		expect(await page.locator(".confetti-piece").count()).toBe(0);
		const resultState = await page.evaluate(() => {
			const fill = document.querySelector(".progress-fill");
			const banner = document.querySelector(".banner-pop");
			return {
				fillTransform: fill ? (fill as HTMLElement).style.transform : "missing",
				fillTransition: fill ? getComputedStyle(fill).transitionDuration : "missing",
				bannerAnimation: banner
					? getComputedStyle(banner).animationName
					: "missing",
				shineDisplay: banner
					? getComputedStyle(banner, "::after").display
					: "missing",
			};
		});
		expect(resultState.fillTransform).toMatch(/^scaleX\(0\.84615/);
		expect(resultState.fillTransition).toBe("0s");
		expect(resultState.bannerAnimation).toBe("none");
		expect(resultState.shineDisplay).toBe("none");
		expect(await collectAnimations()).toEqual([]);
	});
});

test.describe("animation safety", () => {
	test("no horizontal scroll or layout shift during animations; input stays responsive", async ({
		page,
	}) => {
		await useDeterministicRng(page);
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await page.waitForTimeout(400);

		await page.evaluate(() => {
			const w = window as unknown as { __cls?: number };
			w.__cls = 0;
			try {
				if (PerformanceObserver.supportedEntryTypes.includes("layout-shift")) {
					new PerformanceObserver((list) => {
						for (const entry of list.getEntries()) {
							const shift = entry as PerformanceEntry & {
								value?: number;
								hadRecentInput?: boolean;
							};
							if (shift.hadRecentInput) continue;
							w.__cls = (w.__cls ?? 0) + (shift.value ?? 0);
						}
					}).observe({ type: "layout-shift", buffered: true });
				}
			} catch {
				// Browser tanpa dukungan layout-shift: cek CLS dilewati.
			}
		});

		const viewportWidth = await page.evaluate(() => window.innerWidth);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(viewportWidth);

		await page.getByRole("button", { name: COPY.id.start }).click();
		await page.waitForURL("**/tantangan");
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
		).toBeVisible();

		await page.evaluate(() => {
			const w = window as unknown as {
				__samples?: {
					maxScrollW: number;
					frames: number;
					maxConfetti: number;
					running: boolean;
				};
			};
			const samples = {
				maxScrollW: 0,
				frames: 0,
				maxConfetti: 0,
				running: true,
			};
			w.__samples = samples;
			const tick = () => {
				samples.maxScrollW = Math.max(
					samples.maxScrollW,
					document.documentElement.scrollWidth,
				);
				samples.maxConfetti = Math.max(
					samples.maxConfetti,
					document.querySelectorAll(".confetti-piece").length,
				);
				samples.frames++;
				if (samples.running) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		});

		// Ronde 1 benar: klik nyata pada CTA saat animasi pop masih berjalan.
		// Klik opsi langsung (tanpa menunggu teks umpan balik) agar animasi CTA masih berjalan
		// saat diukur, juga di runner CI yang lambat.
		const round1 = expectedChallenge("id")[0];
		await optionGroup(page, "id")
			.getByRole("button", { name: round1.correctLabel, exact: true })
			.click();
		const next = page.getByRole("button", { name: COPY.id.next(2) });
		await next.waitFor({ state: "visible" });
		const runningAnimations = await next.evaluate(
			(el) => el.getAnimations().length,
		);
		// Pastikan CTA ada di dalam viewport (font Linux bisa sedikit berbeda dari macOS).
		await next.scrollIntoViewIfNeeded();
		const box = await next.boundingBox();
		expect(box).not.toBeNull();
		if (box) {
			await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
		}
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(2) }),
		).toBeVisible();
		expect(runningAnimations).toBeGreaterThan(0);

		// Ronde 2 salah: shake tidak menimbulkan scroll horizontal.
		await answerRoundWrong(page, 1);
		await expect(page.locator(".opt-wrong")).toBeVisible();
		await page.waitForTimeout(450);

		// Selesaikan ke Hasil: Ronde 3..10 benar -> skor 11.
		await page.getByRole("button", { name: COPY.id.next(3) }).click();
		for (let i = 2; i < 10; i++) {
			await expect(
				page.getByRole("heading", {
					level: 1,
					name: COPY.id.round(i + 1),
				}),
			).toBeVisible();
			await answerRoundCorrect(page, i);
			await goToNextRound(page, "id", i);
		}
		await page.waitForURL("**/hasil");
		await expect(
			page.getByRole("heading", { name: COPY.id.resultsTitle }),
		).toBeVisible();
		await page.waitForTimeout(950);

		const result = await page.evaluate(() => {
			const w = window as unknown as {
				__cls?: number;
				__samples?: {
					maxScrollW: number;
					frames: number;
					maxConfetti: number;
					running: boolean;
				};
			};
			if (w.__samples) w.__samples.running = false;
			let clsSupported = false;
			try {
				clsSupported =
					PerformanceObserver.supportedEntryTypes.includes("layout-shift");
			} catch {
				clsSupported = false;
			}
			return {
				cls: w.__cls ?? 0,
				samples: w.__samples,
				scrollWidth: document.documentElement.scrollWidth,
				innerWidth: window.innerWidth,
				clsSupported,
			};
		});
		expect(result.samples?.frames ?? 0).toBeGreaterThan(10);
		expect(result.samples?.maxScrollW).toBeLessThanOrEqual(viewportWidth);
		expect(result.samples?.maxConfetti ?? 0).toBeGreaterThan(0);
		expect(result.scrollWidth).toBeLessThanOrEqual(result.innerWidth);
		if (result.clsSupported) {
			expect(result.cls).toBeLessThan(0.01);
		}
	});
});

test.describe("accessibility", () => {
	test("keyboard flow, ARIA, and contrast", async ({ page }) => {
		await useDeterministicRng(page);
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();

		const home = await page.evaluate(() => {
			const visibleMains = [...document.querySelectorAll("main")].filter(
				(el) => el.getClientRects().length > 0,
			).length;
			const parse = (c: string) =>
				c.match(/\d+(\.\d+)?/g)?.slice(0, 3).map(Number) ?? [0, 0, 0];
			const lum = ([r, g, b]: number[]) => {
				const f = (v: number) => {
					v /= 255;
					return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
				};
				return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
			};
			const ratio = (fg: string, bg: string) => {
				const a = lum(parse(fg));
				const b = lum(parse(bg));
				const [hi, lo] = a > b ? [a, b] : [b, a];
				return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
			};
			const cta = [...document.querySelectorAll("button")].find((b) =>
				b.textContent?.includes("Mulai Tantangan"),
			);
			if (!cta) return { visibleMains, ctaRatio: 0, ctaSize: 0 };
			const cs = getComputedStyle(cta);
			return {
				visibleMains,
				ctaRatio: ratio(cs.color, cs.backgroundColor),
				ctaSize: Number.parseFloat(cs.fontSize),
				ctaWeight: Number(cs.fontWeight),
			};
		});
		expect(home.visibleMains).toBe(1);
		// Teks besar (≥ 24px atau ≥ 18.66px bold) cukup 3:1.
		expect(home.ctaSize).toBeGreaterThanOrEqual(18.66);
		expect(home.ctaRatio).toBeGreaterThanOrEqual(3);

		// Keyboard: Enter pada Mulai Tantangan memindahkan fokus ke heading Ronde 1.
		const start = page.getByRole("button", { name: COPY.id.start });
		await start.focus();
		await page.keyboard.press("Enter");
		await page.waitForURL("**/tantangan");
		const heading = page.getByRole("heading", {
			level: 1,
			name: COPY.id.round(1),
		});
		await expect(heading).toBeVisible();
		await expect(heading).toBeFocused();
		expect(
			await page.evaluate(() =>
				document.activeElement?.matches(":focus-visible"),
			),
		).toBe(true);

		// ARIA grup opsi, progres, tombol audio, dan caption live.
		const progress = page.getByRole("progressbar");
		await expect(progress).toHaveAttribute("aria-valuenow", "1");
		await expect(progress).toHaveAttribute("aria-valuemax", "10");
		await expect(progress).toHaveAttribute("aria-label", COPY.id.progressAria(1));
		const group = optionGroup(page, "id");
		await expect(group).toHaveAttribute("aria-label", COPY.id.optionsGroup);
		await expect(group.getByRole("button")).toHaveCount(4);
		await expect(
			page.getByRole("button", { name: /^(Putar|Jeda) Klip Suara$/ }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: COPY.id.replayAudio }),
		).toBeVisible();
		await expect(page.locator("section p[aria-live]")).toHaveAttribute(
			"aria-live",
			"polite",
		);

		// Jawab via keyboard: fokus pindah ke CTA, output live mengumumkan hasil.
		const round = expectedChallenge("id")[0];
		const correctBtn = group.getByRole("button", {
			name: round.correctLabel,
			exact: true,
		});
		await correctBtn.focus();
		await page.keyboard.press("Enter");
		const next = page.getByRole("button", { name: COPY.id.next(2) });
		await expect(next).toBeVisible();
		await expect(next).toBeFocused();
		expect(
			await page.evaluate(() =>
				document.activeElement?.matches(":focus-visible"),
			),
		).toBe(true);
		const feedback = page.locator("output");
		await expect(feedback).toHaveAttribute("aria-live", "polite");
		await expect(feedback).toContainText(round.correctLabel);

		// Enter pada CTA -> Ronde 2, fokus pindah ke heading baru.
		await page.keyboard.press("Enter");
		const heading2 = page.getByRole("heading", {
			level: 1,
			name: COPY.id.round(2),
		});
		await expect(heading2).toBeVisible();
		await expect(heading2).toBeFocused();

		// Kontras teks Ronde (opsi, huruf opsi, hint, heading) ≥ 4.5:1.
		const contrasts = await page.evaluate(() => {
			const parse = (c: string) =>
				c.match(/\d+(\.\d+)?/g)?.slice(0, 3).map(Number) ?? [0, 0, 0];
			const lum = ([r, g, b]: number[]) => {
				const f = (v: number) => {
					v /= 255;
					return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
				};
				return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
			};
			const ratio = (fg: string, bg: string) => {
				const a = lum(parse(fg));
				const b = lum(parse(bg));
				const [hi, lo] = a > b ? [a, b] : [b, a];
				return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
			};
			const opt = document.querySelector(
				'fieldset[aria-label="Pilih Tebakan"] button',
			);
			const badge = opt?.querySelector("span[aria-hidden='true']");
			const h1 = document.querySelector("h1");
			const hint = [...document.querySelectorAll("p")].find((p) =>
				p.textContent?.includes("Pilih satu jawaban"),
			);
			const bodyBg = getComputedStyle(document.body).backgroundColor;
			if (!opt || !badge || !h1 || !hint) return null;
			return {
				optionText: ratio(
					getComputedStyle(opt).color,
					getComputedStyle(opt).backgroundColor,
				),
				optionLetter: ratio(
					getComputedStyle(badge).color,
					getComputedStyle(badge).backgroundColor,
				),
				hint: ratio(getComputedStyle(hint).color, bodyBg),
				h1: ratio(getComputedStyle(h1).color, bodyBg),
			};
		});
		expect(contrasts).not.toBeNull();
		expect(contrasts?.optionText).toBeGreaterThanOrEqual(4.5);
		expect(contrasts?.optionLetter).toBeGreaterThanOrEqual(4.5);
		expect(contrasts?.hint).toBeGreaterThanOrEqual(4.5);
		expect(contrasts?.h1).toBeGreaterThanOrEqual(4.5);
	});
});

test.describe("analytics", () => {
	test("no Cloudflare beacon is injected without VITE_CF_BEACON_TOKEN", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: COPY.id.homeTitle }),
		).toBeVisible();
		await expect(
			page.locator('script[src*="cloudflareinsights"], script[data-cf-beacon]'),
		).toHaveCount(0);
	});
});

async function answerRoundCorrect(
	page: import("@playwright/test").Page,
	roundIndex: number,
): Promise<void> {
	const round = expectedChallenge("id")[roundIndex];
	await optionGroup(page, "id")
		.getByRole("button", { name: round.correctLabel, exact: true })
		.click();
}

async function answerRoundWrong(
	page: import("@playwright/test").Page,
	roundIndex: number,
): Promise<void> {
	const round = expectedChallenge("id")[roundIndex];
	await optionGroup(page, "id")
		.getByRole("button", { name: round.wrongLabel, exact: true })
		.click();
}
