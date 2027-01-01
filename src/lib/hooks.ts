import { useEffect, useState } from "react";

export function prefersReducedMotion(): boolean {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
		return false;
	}
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** true bila pengguna meminta gerakan dikurangi lewat prefers-reduced-motion. */
export function useReducedMotion(): boolean {
	const [reduced, setReduced] = useState(prefersReducedMotion);

	useEffect(() => {
		if (typeof window === "undefined" || !window.matchMedia) return;
		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		const update = () => setReduced(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);

	return reduced;
}

/** Atribut pada <html> yang menjeda loop animasi CSS saat tab tersembunyi. */
export const TAB_HIDDEN_ATTR = "data-tab-hidden";

/**
 * Pantau document.hidden dan setel atribut pada <html> agar loop idle CSS
 * (napas CTA, ikon bergoyang, waveform, dot aktif) berhenti saat tab tersembunyi.
 */
export function useDocumentHidden(): boolean {
	const [hidden, setHidden] = useState(false);

	useEffect(() => {
		if (typeof document === "undefined") return;
		const root = document.documentElement;
		const sync = () => {
			setHidden(document.hidden);
			if (document.hidden) root.setAttribute(TAB_HIDDEN_ATTR, "true");
			else root.removeAttribute(TAB_HIDDEN_ATTR);
		};
		sync();
		document.addEventListener("visibilitychange", sync);
		return () => {
			document.removeEventListener("visibilitychange", sync);
			root.removeAttribute(TAB_HIDDEN_ATTR);
		};
	}, []);

	return hidden;
}

/** Animasi angka 0 -> target dengan requestAnimationFrame; langsung final bila dimatikan. */
export function useCountUp(
	target: number,
	options: { durationMs?: number; enabled?: boolean } = {},
): number {
	const { durationMs = 700, enabled = true } = options;
	const [value, setValue] = useState(enabled ? 0 : target);

	useEffect(() => {
		if (!enabled) {
			setValue(target);
			return;
		}
		let frame = 0;
		let start: number | null = null;
		const tick = (now: number) => {
			if (start === null) start = now;
			const progress = Math.min(1, (now - start) / durationMs);
			const eased = 1 - (1 - progress) ** 3;
			setValue(Math.round(eased * target));
			if (progress < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [target, durationMs, enabled]);

	return value;
}
