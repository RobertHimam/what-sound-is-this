import { test as base, expect } from "@playwright/test";

/** Gagalkan test bila ada error JavaScript tak tertangkap di halaman. */
export const test = base.extend<{ pageErrors: string[] }>({
	pageErrors: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			await use(errors);
			expect(errors, "uncaught page errors").toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };
