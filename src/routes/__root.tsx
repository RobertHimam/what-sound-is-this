import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { t } from "../lib/i18n";
import { GameProvider } from "../state/game";

import appCss from "../styles.css?url";

const CF_BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

// Token Web Analytics Cloudflare bersifat publik; hanya disuntikkan saat build
// dengan VITE_CF_BEACON_TOKEN terisi (production). Dev/test tidak memasang beacon.
function cfBeaconToken(): string | undefined {
	const token = import.meta.env.VITE_CF_BEACON_TOKEN;
	return typeof token === "string" && token.trim() !== ""
		? token.trim()
		: undefined;
}

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: t("id", "metaTitle"),
			},
			{
				name: "description",
				content: t("id", "metaDescription"),
			},
			{
				name: "theme-color",
				content: "#FFFBF0",
			},
		],
		links: [
			{
				rel: "preload",
				href: "/fonts/baloo-2-latin-var.woff2",
				as: "font",
				type: "font/woff2",
				crossOrigin: "anonymous",
			},
			{
				rel: "preload",
				href: "/fonts/nunito-latin-var.woff2",
				as: "font",
				type: "font/woff2",
				crossOrigin: "anonymous",
			},
			{
				rel: "icon",
				type: "image/png",
				href: "/icon-192.png",
			},
			{
				rel: "apple-touch-icon",
				href: "/icon-192.png",
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest",
			},
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
	component: RootComponent,
});

function RootComponent() {
	return (
		<GameProvider>
			<Outlet />
		</GameProvider>
	);
}

function RootDocument({ children }: { children: ReactNode }) {
	const beaconToken = cfBeaconToken();
	return (
		<html lang="id">
			<head>
				<HeadContent />
				{beaconToken ? (
					<script
						defer
						src={CF_BEACON_SRC}
						data-cf-beacon={JSON.stringify({ token: beaconToken })}
					/>
				) : null}
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
