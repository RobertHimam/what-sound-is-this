import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		tailwindcss(),
		tanstackStart({
			spa: {
				enabled: true,
				// Cloudflare Pages membuang akhiran .html dan fallback ke /index.html.
				// Shell SPA ditulis sebagai index.html agar rewrite catch-all tidak loop.
				prerender: {
					outputPath: "/index.html",
				},
			},
		}),
		viteReact(),
	],
});

export default config;
