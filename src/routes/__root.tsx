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
	return (
		<html lang="id">
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
