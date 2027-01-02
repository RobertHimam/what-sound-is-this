import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useRouterState } from "@tanstack/react-router";
import { categories, clips } from "../data/clips";
import { useDocumentHidden } from "../lib/hooks";
import { t } from "../lib/i18n";
import {
	advanceOrFinish,
	type AnswerOutcome,
	type ChallengeSession,
	createSession,
	type RoundResult,
	submitAnswer,
} from "../lib/session";
import {
	DEFAULT_LOCALE,
	getBestScore,
	getLocale,
	recordBestScore,
	saveLocale,
} from "../lib/storage";
import type { Locale } from "../types/domain";

/** Ringkasan akhir Tantangan + status Skor Terbaik. */
export interface GameResult extends RoundResult {
	previousBest: number;
	bestScore: number;
	isNewBest: boolean;
}

interface GameContextValue {
	hydrated: boolean;
	locale: Locale;
	setLocale: (locale: Locale) => void;
	bestScore: number;
	session: ChallengeSession | null;
	result: GameResult | null;
	startChallenge: () => void;
	/** Terapkan tebakan; return hasilnya, atau null bila tebakan ditolak (bukan klik ganda). */
	answer: (optionClipId: string) => AnswerOutcome | null;
	/**
	 * Maju ke Ronde berikutnya; return GameResult (objek yang sama dengan state result)
	 * bila Tantangan baru saja selesai, atau null bila belum selesai/ditolak.
	 * Idempoten: panggilan ganda setelah selesai tidak mencatat ulang Skor Terbaik.
	 */
	nextRound: () => GameResult | null;
}

const GameContext = createContext<GameContextValue | null>(null);

// Penanda sinkron apakah Hasil Tantangan ada di memori. Dipakai guard beforeLoad
// rute /hasil agar refresh langsung dialihkan ke Beranda tanpa sempat merender.
let resultInMemory = false;

export function hasGameResult(): boolean {
	return resultInMemory;
}

export function GameProvider({ children }: { children: ReactNode }) {
	const [hydrated, setHydrated] = useState(false);
	const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
	const [bestScore, setBestScore] = useState(0);
	const [session, setSession] = useState<ChallengeSession | null>(null);
	const [result, setResult] = useState<GameResult | null>(null);
	// Sumber kebenaran sinkron untuk aksi beruntun (klik ganda dalam satu tick).
	const sessionRef = useRef<ChallengeSession | null>(null);
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});

	useDocumentHidden();

	useEffect(() => {
		setLocaleState(getLocale());
		setBestScore(getBestScore());
		setHydrated(true);
	}, []);

	// Judul, deskripsi, dan atribut bahasa mengikuti locale aktif.
	// biome-ignore lint/correctness/useExhaustiveDependencies: pathname memicu penulisan ulang head setelah navigasi
	useEffect(() => {
		if (typeof document === "undefined") return;
		document.documentElement.lang = locale;
		document.title = t(locale, "metaTitle");
		document
			.querySelector('meta[name="description"]')
			?.setAttribute("content", t(locale, "metaDescription"));
	}, [locale, pathname]);

	const setLocale = useCallback((next: Locale) => {
		setLocaleState(next);
		saveLocale(next);
	}, []);

	const startChallenge = useCallback(() => {
		const next = createSession(clips, categories, locale);
		sessionRef.current = next;
		resultInMemory = false;
		setSession(next);
		setResult(null);
	}, [locale]);

	const answer = useCallback((optionClipId: string): AnswerOutcome | null => {
		const step = submitAnswer(sessionRef.current, optionClipId);
		if (!step.accepted || !step.session?.outcome) return null;
		sessionRef.current = step.session;
		setSession(step.session);
		return step.session.outcome;
	}, []);

	const nextRound = useCallback((): GameResult | null => {
		const step = advanceOrFinish(sessionRef.current);
		if (!step.accepted) return null;
		// Kuras sesi lebih dulu agar panggilan ganda tidak mencatat Skor Terbaik dua kali.
		sessionRef.current = step.session;
		setSession(step.session);
		if (!step.finished) return null;
		const update = recordBestScore(step.finished.score);
		const nextResult: GameResult = { ...step.finished, ...update };
		setBestScore(update.bestScore);
		setResult(nextResult);
		resultInMemory = true;
		return nextResult;
	}, []);

	const value = useMemo<GameContextValue>(
		() => ({
			hydrated,
			locale,
			setLocale,
			bestScore,
			session,
			result,
			startChallenge,
			answer,
			nextRound,
		}),
		[
			hydrated,
			locale,
			setLocale,
			bestScore,
			session,
			result,
			startChallenge,
			answer,
			nextRound,
		],
	);

	return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
	const value = useContext(GameContext);
	if (!value) {
		throw new Error("useGame must be used inside GameProvider");
	}
	return value;
}
