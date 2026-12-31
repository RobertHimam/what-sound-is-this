import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/hasil")({ component: Hasil });

function Hasil() {
	return (
		<section className="rounded-3xl border border-line bg-card p-6 text-center shadow-sm">
			<h1 className="font-display text-3xl font-bold text-ink">Hasil</h1>
			<p className="mt-2 text-muted">
				Route kosong M1 untuk memastikan routing SPA jalan. UI penuh di M4.
			</p>
			<Link
				to="/"
				className="mt-6 inline-block rounded-full bg-coral px-6 py-3 font-display font-bold text-white shadow-sm transition hover:bg-coral-dark"
			>
				Ke Beranda
			</Link>
		</section>
	);
}
