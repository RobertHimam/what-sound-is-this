import { expect, test } from "@playwright/test";

test("loads home route", async ({ page }) => {
	await page.goto("/");
	await expect(page).toHaveTitle(/What Sound Is This/);
	await expect(
		page.getByRole("heading", { name: "Suara apa ini?" }),
	).toBeVisible();
});
