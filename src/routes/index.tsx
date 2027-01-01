import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Brand } from "../components/Brand";
import { Button } from "../components/Button";
import { CATEGORY_IDS, CategoryChip } from "../components/CategoryChip";
import {
	IconHeadphones,
	IconPlay,
	IconTimerOff,
	IconTrophy,
	IconUserX,
} from "../components/icons";
import { LanguageToggle } from "../components/LanguageToggle";
import { Nav } from "../components/Nav";
import { PlayButton } from "../components/PlayButton";
import { Waveform } from "../components/Waveform";
import { clips } from "../data/clips";
import { t } from "../lib/i18n";
import { MAX_SCORE } from "../lib/scoring";
import { useGame } from "../state/game";

export const Route = createFileRoute("/")({ component: Home });

const DEMO_CLIP = clips[0];

const SAMPLE_OPTIONS: Record<"id" | "en", readonly string[]> = {
	id: ["Kucing", "Anjing", "Burung", "Sapi"],
	en: ["Cat", "Dog", "Bird", "Cow"],
};

function Home() {
	const { locale, bestScore, startChallenge } = useGame();
	const navigate = useNavigate();

	const [demoPlaying, setDemoPlaying] = useState(false);
	const demoAudioRef = useRef<HTMLAudioElement | null>(null);

	useEffect(() => {
		return () => {
			demoAudioRef.current?.pause();
		};
	}, []);

	const toggleDemo = () => {
		let audio = demoAudioRef.current;
		if (!audio) {
			audio = new Audio(DEMO_CLIP.audioFile);
			audio.preload = "auto";
			audio.addEventListener("play", () => setDemoPlaying(true));
			audio.addEventListener("pause", () => setDemoPlaying(false));
			audio.addEventListener("ended", () => setDemoPlaying(false));
			audio.addEventListener("error", () => setDemoPlaying(false));
			demoAudioRef.current = audio;
		}
		if (!audio.paused) {
			audio.pause();
			return;
		}
		audio.currentTime = 0;
		void audio.play().catch(() => setDemoPlaying(false));
	};

	const handleStart = () => {
		demoAudioRef.current?.pause();
		startChallenge();
		navigate({ to: "/tantangan" });
	};

	const demoAria = demoPlaying
		? t(locale, "pauseAudioAria")
		: t(locale, "playAudioAria");

	return (
		<div className="min-h-dvh overflow-x-clip bg-bg text-ink">
			<DesktopHome
				locale={locale}
				bestScore={bestScore}
				demoPlaying={demoPlaying}
				demoAria={demoAria}
				onToggleDemo={toggleDemo}
				onStart={handleStart}
			/>
			<MobileHome
				locale={locale}
				bestScore={bestScore}
				demoPlaying={demoPlaying}
				demoAria={demoAria}
				onToggleDemo={toggleDemo}
				onStart={handleStart}
			/>
		</div>
	);
}

interface HomeScreenProps {
	locale: "id" | "en";
	bestScore: number;
	demoPlaying: boolean;
	demoAria: string;
	onToggleDemo: () => void;
	onStart: () => void;
}

function DemoChip({ locale }: { locale: "id" | "en" }) {
	return (
		<span className="inline-flex items-center gap-[7px] rounded-full border-2 border-ink bg-white px-3.5 py-2 text-ink">
			<IconHeadphones size={17} strokeWidth={2.4} />
			<span className="font-display text-sm font-bold">
				{t(locale, "demoChip")}
			</span>
		</span>
	);
}

function Facts({ locale }: { locale: "id" | "en" }) {
	const facts = [
		{ key: "factRandom", icon: <IconHeadphones size={18} /> },
		{ key: "factNoTimer", icon: <IconTimerOff size={18} /> },
		{ key: "factNoAccount", icon: <IconUserX size={18} /> },
	] as const;

	return (
		<div className="flex flex-wrap items-center gap-2.5">
			{facts.map((fact, index) => (
				<span
					key={fact.key}
					className="anim-pop inline-flex items-center gap-2 rounded-full border-2 border-line bg-card px-4 py-2.5 text-sm font-extrabold text-ink"
					style={{ "--i": index + 4 } as React.CSSProperties}
				>
					<span aria-hidden="true" className="inline-flex text-coral-dark">
						{fact.icon}
					</span>
					{t(locale, fact.key)}
				</span>
			))}
		</div>
	);
}

function Steps({ locale }: { locale: "id" | "en" }) {
	const steps = [
		{ title: "step1Title", desc: "step1Desc", n: 1 },
		{ title: "step2Title", desc: "step2Desc", n: 2 },
		{ title: "step3Title", desc: "step3Desc", n: 3 },
	] as const;

	return (
		<section
			aria-label={t(locale, "howToPlayTitle")}
			className="grid grid-cols-3 gap-2"
		>
			{steps.map((step, index) => (
				<div
					key={step.n}
					className="anim-fade-up flex flex-col gap-[3px] rounded-[20px] border-2 border-line bg-card p-2.5"
					style={{ "--i": index } as React.CSSProperties}
				>
					<span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink font-display text-[15px] font-bold text-white">
						{step.n}
					</span>
					<span className="font-display text-[15px] leading-tight font-bold text-ink">
						{t(locale, step.title)}
					</span>
					<span className="text-[11px] leading-snug font-bold text-muted">
						{t(locale, step.desc)}
					</span>
				</div>
			))}
		</section>
	);
}

function HomeCategories({ locale, size }: { locale: "id" | "en"; size: "sm" | "lg" }) {
	return (
		<div className="flex flex-col gap-2.5">
			<p
				className={`font-extrabold text-muted ${
					size === "lg"
						? "text-xs tracking-wide uppercase"
						: "text-[13px]"
				}`}
			>
				{t(locale, "categoriesLabel")}
			</p>
			<div
				className={`flex flex-wrap items-center ${size === "lg" ? "gap-2.5" : "gap-1.5"}`}
			>
				{CATEGORY_IDS.map((id, index) => (
					<span
						key={id}
						className="anim-pop inline-flex"
						style={{ "--i": index } as React.CSSProperties}
					>
						<CategoryChip categoryId={id} size={size} />
					</span>
				))}
			</div>
		</div>
	);
}

function MobileHome({
	locale,
	bestScore,
	demoPlaying,
	demoAria,
	onToggleDemo,
	onStart,
}: HomeScreenProps) {
	return (
		<main className="flex min-h-dvh flex-col gap-[9px] px-4 pt-1.5 pb-3 lg:hidden">
			<div className="flex items-center justify-between">
				<Brand compact />
				<LanguageToggle />
			</div>

			<div className="mt-[3px] flex flex-col gap-2">
				<h1 className="font-display text-[38px] leading-[1.15] font-bold text-ink">
					{t(locale, "homeTitle")}
				</h1>
				<p className="text-base leading-snug font-bold text-muted">
					{t(locale, "homeTagline")}
				</p>
			</div>

			<section className="flex flex-col gap-2.5 rounded-[28px] border-2 border-ink bg-yellow p-4 text-ink shadow-hard">
				<div className="flex items-center justify-between gap-2">
					<DemoChip locale={locale} />
					<span className="text-[13px] font-extrabold text-ink">
						{t(locale, "demoRound")}
					</span>
				</div>
				<div className="flex items-center gap-3.5">
					<PlayButton
						playing={demoPlaying}
						onClick={onToggleDemo}
						ariaLabel={demoAria}
						size="sm"
					/>
					<Waveform playing={demoPlaying} className="flex-1" />
				</div>
				<p className="text-center text-sm leading-snug font-bold text-ink">
					{demoPlaying ? t(locale, "playingCaption") : t(locale, "demoHint")}
				</p>
			</section>

			<section className="flex items-center gap-3 rounded-[22px] border-2 border-line bg-card p-3">
				<span
					aria-hidden="true"
					className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-best-bg text-coral-dark ${
						bestScore > 0 ? "trophy-bounce" : ""
					}`}
				>
					<IconTrophy size={23} strokeWidth={2.4} />
				</span>
				<div className="flex min-w-0 flex-1 flex-col gap-px">
					<span className="text-[13px] font-extrabold text-muted">
						{t(locale, "bestScoreLabel")}
					</span>
					<div className="flex items-baseline gap-1.5">
						<span className="font-display text-[30px] leading-none font-bold text-ink">
							{bestScore}
						</span>
						<span className="text-sm font-extrabold text-muted">
							{t(locale, "ofMax", { max: MAX_SCORE })}
						</span>
					</div>
				</div>
			</section>

			<HomeCategories locale={locale} size="sm" />
			<Steps locale={locale} />

			<div className="flex-1" />

			<Button
				breathe
				className="w-full"
				icon={<IconPlay size={20} strokeWidth={2.4} />}
				onClick={onStart}
			>
				{t(locale, "startChallenge")}
			</Button>
			<p className="text-center text-[13px] leading-snug font-bold text-muted">
				{t(locale, "privacyNoteShort")}
			</p>
		</main>
	);
}

function DesktopHome({
	locale,
	demoPlaying,
	demoAria,
	onToggleDemo,
	onStart,
}: HomeScreenProps) {
	return (
		<div className="hidden min-h-dvh flex-col lg:flex">
			<Nav showBestScore />
			<main className="flex flex-1 items-start gap-12 pt-6 pr-12 pb-12 pl-16">
				<div className="flex min-w-0 flex-1 flex-col gap-5">
					<h1 className="font-display text-[76px] leading-[1.05] font-bold text-ink">
						{t(locale, "homeTitle")}
					</h1>
					<p className="max-w-[640px] text-[19px] leading-snug font-bold text-muted">
						{t(locale, "homeTagline")}
					</p>
					<Facts locale={locale} />
					<div className="flex flex-wrap items-center gap-3.5">
						<Button
							breathe
							icon={<IconPlay size={20} strokeWidth={2.4} />}
							onClick={onStart}
						>
							{t(locale, "startChallenge")}
						</Button>
						<span className="text-sm font-extrabold text-muted">
							{t(locale, "startMeta")}
						</span>
					</div>
					<p className="text-sm leading-snug font-bold text-muted">
						{t(locale, "privacyNote")}
					</p>
					<div className="mt-1">
						<HomeCategories locale={locale} size="lg" />
					</div>
				</div>

				<div className="flex w-[560px] shrink-0 flex-col gap-4">
					<section className="flex flex-col gap-[18px] rounded-[32px] border-2 border-ink bg-yellow p-7 text-ink shadow-hard">
						<div className="flex items-center justify-between">
							<DemoChip locale={locale} />
							<span className="text-[13px] font-extrabold text-ink">
								{t(locale, "demoRound")}
							</span>
						</div>
						<div className="flex justify-center">
							<PlayButton
								playing={demoPlaying}
								onClick={onToggleDemo}
								ariaLabel={demoAria}
								size="sm"
							/>
						</div>
						<Waveform playing={demoPlaying} />
						<p className="text-center text-sm leading-snug font-bold text-ink">
							{demoPlaying
								? t(locale, "playingCaption")
								: t(locale, "demoHintDesktop")}
						</p>
					</section>

					<div
						aria-hidden="true"
						className="flex flex-col gap-3"
					>
						{SAMPLE_OPTIONS[locale].map((label, index) => (
							<div
								key={label}
								className="flex items-center gap-3 rounded-[20px] border-2 border-line bg-card px-4 py-[13px]"
							>
								<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-best-bg font-display text-[17px] font-bold text-ink">
									{String.fromCharCode(65 + index)}
								</span>
								<span className="font-display text-lg leading-tight font-bold text-ink">
									{label}
								</span>
							</div>
						))}
					</div>
				</div>
			</main>
		</div>
	);
}
