import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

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
				title: "What Sound Is This",
			},
			{
				name: "description",
				content: "Game tebak suara santai — dengarkan klipnya, tebak suaranya.",
			},
		],
		links: [
			{
				rel: "icon",
				href: "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E",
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
		<div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6 sm:max-w-lg">
			<header className="mb-6 text-center">
				<p className="font-display text-sm font-bold tracking-wide text-coral uppercase">
					What Sound Is This
				</p>
			</header>
			<main className="flex-1">
				<Outlet />
			</main>
			<footer className="mt-8 text-center text-sm text-muted">
				M1 scaffolding — UI penuh di M4.
			</footer>
		</div>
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
