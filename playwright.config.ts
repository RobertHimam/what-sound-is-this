import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "@playwright/test";

// Di macOS 27, Firefox bawaan Playwright membaca folder app-data yang dilindungi TCC.
// CFFIXED_USER_HOME ke folder sementara membuat Firefox memakai app-data sendiri.
function firefoxEnv(): Record<string, string> | undefined {
	if (process.platform !== "darwin") return undefined;
	const dir = join(tmpdir(), "wsit-firefox-home");
	mkdirSync(dir, { recursive: true });
	const env: Record<string, string> = {};
	for (const [key, value] of Object.entries(process.env)) {
		if (value !== undefined) env[key] = value;
	}
	env.CFFIXED_USER_HOME = dir;
	return env;
}

const mobile = {
	viewport: { width: 390, height: 844 },
	hasTouch: true,
};

const firefoxEnvVars = firefoxEnv();

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	// Runner CI 2-4 core lebih lambat dari mesin lokal; beri ruang untuk test alur 10 Ronde.
	timeout: 90_000,
	expect: { timeout: 10_000 },
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [["list"], ["html", { open: "never" }]],
	use: {
		baseURL: "http://localhost:3000",
		trace: "on-first-retry",
		screenshot: "only-on-failure",
	},
	projects: [
		{
			name: "chromium",
			use: { browserName: "chromium", ...mobile, isMobile: true },
		},
		{
			name: "firefox",
			use: {
				browserName: "firefox",
				...mobile,
				// Workaround CFFIXED_USER_HOME hanya untuk macOS; di Linux launchOptions tidak diisi.
				...(firefoxEnvVars ? { launchOptions: { env: firefoxEnvVars } } : {}),
			},
		},
		{
			name: "webkit",
			use: { browserName: "webkit", ...mobile, isMobile: true },
		},
	],
	webServer: {
		command: "bun run dev",
		url: "http://localhost:3000",
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
