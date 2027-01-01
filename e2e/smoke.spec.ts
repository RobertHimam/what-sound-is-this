import { expect, test } from "./fixtures";
import {
	BEST_SCORE_KEY,
	bestScoreCard,
	COPY,
	expectedChallenge,
	goToNextRound,
	optionGroup,
	scoreSlot,
	useDeterministicRng,
} from "./helpers";

test("loads home route", async ({ page }) => {
	await page.goto("/");
	await expect(page).toHaveTitle(/What Sound Is This/);
	await expect(
		page.getByRole("heading", { name: "Suara apa ini?" }),
	).toBeVisible();
});

test("full deterministic challenge: bonus on rounds 3/6/9, result, best score saved, new challenge", async ({
	page,
}) => {
	await useDeterministicRng(page);
	const rounds = expectedChallenge("id");

	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: COPY.id.homeTitle }),
	).toBeVisible();
	await expect(bestScoreCard(page)).toContainText("0");

	await page.getByRole("button", { name: COPY.id.start }).click();
	await page.waitForURL("**/tantangan");

	// 9 benar beruntun (bonus di Ronde 3, 6, 9) lalu Ronde 10 salah -> Skor 12.
	const steps = [
		{ correct: true, score: 1, streak: 1, bonus: false },
		{ correct: true, score: 2, streak: 2, bonus: false },
		{ correct: true, score: 4, streak: 3, bonus: true },
		{ correct: true, score: 5, streak: 4, bonus: false },
		{ correct: true, score: 6, streak: 5, bonus: false },
		{ correct: true, score: 8, streak: 6, bonus: true },
		{ correct: true, score: 9, streak: 7, bonus: false },
		{ correct: true, score: 10, streak: 8, bonus: false },
		{ correct: true, score: 12, streak: 9, bonus: true },
		{ correct: false, score: 12, streak: 0, bonus: false },
	] as const;

	for (let i = 0; i < steps.length; i++) {
		const step = steps[i];
		const round = rounds[i];
		await expect(
			page.getByRole("heading", { level: 1, name: COPY.id.round(i + 1) }),
		).toBeVisible();
		await expect(page.getByRole("progressbar")).toHaveAttribute(
			"aria-valuenow",
			String(i + 1),
		);
		const group = optionGroup(page, "id");
		for (const label of round.optionLabels) {
			await expect(
				group.getByRole("button", { name: label, exact: true }),
			).toBeVisible();
		}

		const label = step.correct ? round.correctLabel : round.wrongLabel;
		await group.getByRole("button", { name: label, exact: true }).click();

		const feedback = page.locator("output");
		await expect(feedback).toContainText(
			step.correct
				? `Benar! Jawabanmu: ${round.correctLabel}`
				: `Bukan itu. Jawaban benar: ${round.correctLabel}`,
		);
		await expect(
			page.getByText(COPY.id.score(step.score), { exact: true }),
		).toBeVisible();
		await expect(
			page.getByText(COPY.id.streak(step.streak), { exact: true }),
		).toBeVisible();
		await expect(
			page.getByText(COPY.id.bonusBadge, { exact: true }),
		).toHaveCount(step.bonus ? 1 : 0);
		if (step.bonus) {
			await expect(feedback).toContainText("bonus +1 poin!");
		}

		await goToNextRound(page, "id", i);
	}

	await page.waitForURL("**/hasil");
	await expect(
		page.getByRole("heading", { name: COPY.id.resultsTitle }),
	).toBeVisible();
	await expect(
		page.getByText("Kamu menebak 9 dari 10 suara dengan benar."),
	).toBeVisible();
	await expect(scoreSlot(page)).toHaveText("12");

	const breakdown = page.locator("section", {
		hasText: "Tebakan benar × 9",
	});
	await expect(breakdown.getByText("+9", { exact: true })).toBeVisible();
	await expect(breakdown.getByText("Bonus Rentetan × 3")).toBeVisible();
	await expect(breakdown.getByText("+3", { exact: true })).toBeVisible();
	await expect(breakdown.getByText("Tebakan salah × 1")).toBeVisible();
	await expect(breakdown.getByText("0", { exact: true })).toBeVisible();
	await expect(
		page.getByText("Skor Terbaik baru di perangkat ini — 12"),
	).toBeVisible();
	await expect(
		page.getByText("Skor Terbaik baru: 12").first(),
	).toBeVisible();
	expect(
		await page.evaluate((key) => localStorage.getItem(key), BEST_SCORE_KEY),
	).toBe("12");

	// Main Tantangan Baru: sesi baru mulai dari Ronde 1, Skor 0.
	await page.getByRole("button", { name: COPY.id.playAgain }).click();
	await page.waitForURL("**/tantangan");
	await expect(
		page.getByRole("heading", { level: 1, name: COPY.id.round(1) }),
	).toBeVisible();
	await expect(
		page.getByText(COPY.id.score(0), { exact: true }),
	).toBeVisible();
	await expect(
		page.getByText(COPY.id.streak(0), { exact: true }),
	).toBeVisible();

	// Buka ulang Beranda: Skor Terbaik tetap tersimpan.
	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: COPY.id.homeTitle }),
	).toBeVisible();
	await expect(bestScoreCard(page)).toContainText("12");
});
