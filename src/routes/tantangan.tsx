import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/tantangan")({ component: Tantangan });

function Tantangan() {
	return (
		<section className="rounded-3xl border border-line bg-card p-6 text-center shadow-sm">
			<h1 className="font-display text-3xl font-bold text-ink">Tantangan</h1>
			<p className="mt-2 text-muted">
				Route kosong M1 untuk memastikan routing SPA jalan. UI penuh di M4.
			</p>
			<div className="mt-6 flex flex-wrap justify-center gap-3">
				<Link
					to="/"
					className="inline-block rounded-full border border-line bg-card px-5 py-3 font-display font-bold text-ink"
				>
					Beranda
				</Link>
				<Link
					to="/hasil"
					className="inline-block rounded-full bg-coral px-5 py-3 font-display font-bold text-white shadow-sm transition hover:bg-coral-dark"
				>
					Ke Hasil
				</Link>
			</div>
		</section>
	);
}
