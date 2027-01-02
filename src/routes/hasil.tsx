import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "../components/Button";
import { Confetti, type ConfettiOrigin } from "../components/Confetti";
import {
	IconCheck,
	IconFlame,
	IconReplay,
	IconSparkles,
	IconTrophy,
	IconX,
} from "../components/icons";
import { Nav } from "../components/Nav";
import { useCountUp, useReducedMotion } from "../lib/hooks";
import { t } from "../lib/i18n";
import { playResultSfx } from "../lib/sfx";
import { hasGameResult, useGame } from "../state/game";

export const Route = createFileRoute("/hasil")({
	// Refresh /hasil tanpa sesi di memori: alihkan sebelum komponen dirender
	// agar tidak ada kilatan layar kosong.
	beforeLoad: () => {
		if (!hasGameResult()) throw redirect({ to: "/", replace: true });
	},
	component: Hasil,
});

interface ConfettiState {
	trigger: number;
	origin: ConfettiOrigin;
}

function Hasil() {
	const { hydrated, locale, result, session, startChallenge } = useGame();
	const navigate = useNavigate();
	const reduced = useReducedMotion();

	const [progress, setProgress] = useState(0);
	const [confetti, setConfetti] = useState<ConfettiState | null>(null);
	const bannerRef = useRef<HTMLDivElement | null>(null);
	const headingRef = useRef<HTMLHeadingElement | null>(null);
	const initialResultRef = useRef(result !== null);

	const shownScore = useCountUp(result?.score ?? 0, { enabled: !reduced });

	// Fokus keyboard: saat masuk dari "Lihat Hasil", pindahkan fokus ke heading Hasil.
	useEffect(() => {
		if (initialResultRef.current) headingRef.current?.focus();
	}, []);

	// Efek Suara penutup sudah diputar sinkron dari klik "Lihat Hasil" di Tantangan.
	// Effect ini safety net best-effort bila layar Hasil dirender dengan result yang
	// belum pernah diputar; back/forward dengan objek result yang sama sengaja tidak
	// memutar ulang (WeakSet), begitu juga toggle bahasa dan render ulang.
	useEffect(() => {
		if (!result) return;
		playResultSfx(result);
	}, [result]);

	// Jangan alihkan saat "Main Tantangan Baru" sedang memulai sesi baru
	// (result sudah null tetapi session sudah terisi).
	useEffect(() => {
		if (result || session || !hydrated) return;
		navigate({ to: "/", replace: true });
	}, [result, session, hydrated, navigate]);

	useEffect(() => {
		if (!result) return;
		const ratio = Math.max(0, Math.min(1, result.score / result.maxScore));
		if (reduced) {
			setProgress(ratio);
			return;
		}
		const timer = window.setTimeout(() => setProgress(ratio), 40);
		return () => window.clearTimeout(timer);
	}, [result, reduced]);

	useEffect(() => {
		if (!result?.isNewBest) return;
		const frame = window.requestAnimationFrame(() => {
			const rect = bannerRef.current?.getBoundingClientRect();
			if (!rect) return;
			setConfetti({
				trigger: Date.now(),
				origin: {
					x: rect.left + rect.width / 2,
					y: rect.top + rect.height / 2,
				},
			});
		});
		return () => window.cancelAnimationFrame(frame);
	}, [result?.isNewBest]);

	if (!result) {
		return null;
	}

	const handlePlayAgain = () => {
		startChallenge();
		navigate({ to: "/tantangan" });
	};

	const breakdown = [
		{
			key: "correct",
			icon: <IconCheck size={17} strokeWidth={2.8} />,
			tone: "bg-green-strong",
			label: t(locale, "breakdownCorrect", { count: result.correctCount }),
			value: `+${result.correctCount}`,
		},
		{
			key: "bonus",
			icon: <IconFlame size={17} strokeWidth={2.4} />,
			tone: "bg-coral-dark",
			label: t(locale, "breakdownBonus", { count: result.bonusCount }),
			value: `+${result.bonusCount}`,
		},
		{
			key: "wrong",
			icon: <IconX size={17} strokeWidth={2.8} />,
			tone: "bg-red-strong",
			label: t(locale, "breakdownWrong", { count: result.wrongCount }),
			value: "0",
		},
	];

	return (
		<div className="flex min-h-dvh flex-col overflow-x-clip bg-bg text-ink">
			<Nav />
			<main className="mx-auto flex w-full flex-1 flex-col gap-3 px-5 pt-2.5 pb-3.5 lg:max-w-[680px] lg:gap-5 lg:px-0 lg:pt-4 lg:pb-10">
				<section className="anim-pop flex w-full flex-col items-center gap-2.5 rounded-[32px] border-2 border-ink bg-card p-5 text-center shadow-hard lg:gap-3.5 lg:p-8">
					<span className="trophy-bounce flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-ink bg-yellow lg:h-[88px] lg:w-[88px]">
						<span
							className={`inline-flex items-center justify-center text-ink ${
								result.isNewBest ? "trophy-pop" : ""
							}`}
						>
							<IconTrophy size={42} strokeWidth={2.4} />
						</span>
					</span>

					<h1
						ref={headingRef}
						tabIndex={-1}
						className="focus-ring rounded-xl font-display text-[30px] leading-tight font-bold text-ink lg:text-[36px]"
					>
						{t(locale, "resultsTitle")}
					</h1>
					<p className="text-base leading-snug font-bold text-muted lg:text-[17px]">
						{t(locale, "resultLine", {
							correct: result.correctCount,
							total: result.totalRounds,
						})}
					</p>

					<div className="flex items-baseline justify-center gap-2 lg:gap-2.5">
						<span className="inline-block w-[2.2ch] text-right font-display text-[58px] leading-none font-bold text-coral-dark tabular-nums lg:text-[84px]">
							{shownScore}
						</span>
						<span className="flex flex-col items-start gap-0.5">
							<span className="font-display text-lg leading-none font-bold text-ink lg:text-xl">
								{t(locale, "ofMax", { max: result.maxScore })}
							</span>
							<span className="text-xs leading-tight font-bold text-muted lg:text-sm">
								{t(locale, "maxScoreNote")}
							</span>
						</span>
					</div>

					<div className="flex w-full flex-col gap-1.5">
						<div className="h-4 w-full overflow-hidden rounded-full bg-line lg:h-[18px]">
							<div
								className="progress-fill h-full w-full origin-left rounded-full bg-teal-fill"
								style={{ transform: `scaleX(${progress})` }}
							/>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-xs font-extrabold text-muted">0</span>
							<span className="text-xs font-extrabold text-teal-strong">
								{result.isNewBest
									? t(locale, "bestBarNew", { score: result.bestScore })
									: t(locale, "bestBar", { score: result.bestScore })}
							</span>
						</div>
					</div>
				</section>

				<div className="flex w-full flex-1 flex-col gap-3 lg:flex-none lg:flex-row lg:items-start lg:gap-4">
					<section
						aria-label={t(locale, "resultsTitle")}
						className="flex w-full flex-col rounded-3xl border-2 border-line bg-card px-4 py-0.5 lg:flex-1 lg:px-5 lg:py-1.5"
					>
						{breakdown.map((row, index) => (
							<div key={row.key}>
								{index > 0 ? (
									<div aria-hidden="true" className="h-0.5 w-full bg-line" />
								) : null}
								<div
									className="anim-fade-up flex items-center gap-3 py-2.5 lg:py-[15px]"
									style={{ "--i": index } as React.CSSProperties}
								>
									<div className="flex min-w-0 flex-1 items-center gap-2.5">
										<span
											aria-hidden="true"
											className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-white ${row.tone}`}
										>
											{row.icon}
										</span>
										<span className="text-[15px] leading-snug font-extrabold text-ink">
											{row.label}
										</span>
									</div>
									<span className="font-display text-lg font-bold text-ink">
										{row.value}
									</span>
								</div>
							</div>
						))}
					</section>

					<div className="flex flex-1 flex-col gap-3 lg:w-[300px] lg:flex-none">
						<div
							ref={bannerRef}
							className={`order-1 flex items-center gap-2.5 rounded-[20px] border-2 border-yellow bg-best-bg px-4 py-3.5 lg:order-2 ${
								result.isNewBest ? "banner-pop banner-shine" : ""
							}`}
						>
							<IconSparkles
								size={20}
								strokeWidth={2.4}
								className="shrink-0 text-coral-dark"
							/>
							<span className="font-display text-[15px] leading-snug font-bold text-ink">
								<span className="lg:hidden">
									{result.isNewBest
										? t(locale, "newBestBanner", {
												score: result.bestScore,
											})
										: t(locale, "bestBanner", { score: result.bestScore })}
								</span>
								<span className="hidden lg:inline">
									{result.isNewBest
										? t(locale, "bestBarNew", { score: result.bestScore })
										: t(locale, "bestBar", { score: result.bestScore })}
								</span>
							</span>
						</div>

						<div className="order-2 mt-auto flex flex-col gap-3 lg:order-1 lg:mt-0">
							<Button
								className="w-full"
								icon={<IconReplay size={20} strokeWidth={2.4} />}
								iconShift={false}
								onClick={handlePlayAgain}
							>
								{t(locale, "playAgain")}
							</Button>
							<Button
								variant="secondary"
								className="w-full"
								icon={<IconReplay size={18} strokeWidth={2.4} />}
								iconShift={false}
								onClick={() => navigate({ to: "/" })}
							>
								{t(locale, "backHome")}
							</Button>
						</div>
					</div>
				</div>
			</main>

			<Confetti
				trigger={confetti?.trigger ?? 0}
				origin={confetti?.origin ?? null}
				count={22}
				big
			/>
		</div>
	);
}
