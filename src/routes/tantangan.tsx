import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../components/Button";
import { Confetti, type ConfettiOrigin } from "../components/Confetti";
import { FeedbackCard } from "../components/FeedbackCard";
import { HudPill } from "../components/HudPill";
import {
	IconArrowRight,
	IconFlame,
	IconReplay,
	IconStar,
} from "../components/icons";
import { Nav } from "../components/Nav";
import { OptionButton, type OptionState } from "../components/OptionButton";
import { PlayButton } from "../components/PlayButton";
import { RoundDots } from "../components/RoundDots";
import { Waveform } from "../components/Waveform";
import { clips } from "../data/clips";
import { t } from "../lib/i18n";
import { isLastRound } from "../lib/session";
import { TOTAL_ROUNDS } from "../lib/scoring";
import {
	playResultSfx,
	playSfxList,
	preloadSfx,
	sfxForAnswer,
} from "../lib/sfx";
import { useGame } from "../state/game";
import type { Clip } from "../types/domain";

export const Route = createFileRoute("/tantangan")({ component: Tantangan });

const clipById = new Map<string, Clip>(clips.map((clip) => [clip.id, clip]));

function getClip(id: string): Clip {
	const clip = clipById.get(id);
	if (!clip) throw new Error(`Unknown clip: ${id}`);
	return clip;
}

interface ConfettiState {
	trigger: number;
	origin: ConfettiOrigin;
}

function Tantangan() {
	const { hydrated, locale, session, startChallenge, answer, nextRound } =
		useGame();
	const navigate = useNavigate();
	const startedRef = useRef(false);

	const [isPlaying, setIsPlaying] = useState(false);
	const [hasPlayed, setHasPlayed] = useState(false);
	const [playbackFailed, setPlaybackFailed] = useState(false);
	const [confetti, setConfetti] = useState<ConfettiState | null>(null);
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const headingRef = useRef<HTMLHeadingElement | null>(null);
	const nextButtonRef = useRef<HTMLButtonElement | null>(null);

	const round = session?.challenge.rounds[session.currentIndex] ?? null;
	const outcome = session?.outcome ?? null;
	const clip = round ? getClip(round.clipId) : null;
	const scoreState = session?.scoreState ?? null;
	const challenge = session?.challenge ?? null;
	const currentIndex = session?.currentIndex ?? 0;
	const previousIndexRef = useRef(currentIndex);
	const hadOutcomeRef = useRef(false);
	const initialSessionRef = useRef(session !== null);

	useEffect(() => {
		if (session) {
			startedRef.current = true;
			return;
		}
		if (!hydrated || startedRef.current) return;
		startedRef.current = true;
		startChallenge();
	}, [hydrated, session, startChallenge]);

	// Fokus keyboard: saat masuk lewat tombol "Mulai Tantangan"/"Main Tantangan Baru",
	// pindahkan fokus ke heading Ronde 1 agar tidak jatuh ke body.
	useEffect(() => {
		if (initialSessionRef.current) headingRef.current?.focus();
	}, []);

	// Fokus keyboard: pindah ke heading Ronde baru setelah maju Ronde (bukan saat mount awal).
	useEffect(() => {
		if (previousIndexRef.current === currentIndex) return;
		previousIndexRef.current = currentIndex;
		headingRef.current?.focus();
	}, [currentIndex]);

	// Fokus keyboard: setelah menjawab, pindah ke CTA Lanjut agar tidak jatuh ke body.
	useEffect(() => {
		const answered = outcome !== null;
		if (answered && !hadOutcomeRef.current) {
			nextButtonRef.current?.focus();
		}
		hadOutcomeRef.current = answered;
	}, [outcome]);

	// Pra-muat Efek Suara saat masuk Tantangan; Beranda tidak memuat aset SFX.
	useEffect(() => {
		preloadSfx();
	}, []);

	// Muat + autoplay Klip Suara tiap Ronde baru; fallback tombol Putar bila ditolak.
	useEffect(() => {
		if (!clip || typeof Audio === "undefined") return;
		let cancelled = false;
		setIsPlaying(false);
		setHasPlayed(false);
		setPlaybackFailed(false);

		const audio = new Audio(clip.audioFile);
		audio.preload = "auto";
		audioRef.current = audio;

		const onPlay = () => {
			if (cancelled) return;
			setIsPlaying(true);
			setHasPlayed(true);
		};
		const onPause = () => {
			if (!cancelled) setIsPlaying(false);
		};
		const onEnded = () => {
			if (cancelled) return;
			setIsPlaying(false);
			setHasPlayed(true);
		};
		const onError = () => {
			if (cancelled) return;
			setIsPlaying(false);
			setPlaybackFailed(true);
		};
		audio.addEventListener("play", onPlay);
		audio.addEventListener("pause", onPause);
		audio.addEventListener("ended", onEnded);
		audio.addEventListener("error", onError);

		const attempt = audio.play();
		if (attempt) {
			attempt.catch((error: unknown) => {
				if (cancelled) return;
				const name =
					error && typeof error === "object" && "name" in error
						? (error as { name?: string }).name
						: undefined;
				// NotAllowedError: autoplay diblokir → tampilkan tombol Putar.
				if (name === "NotAllowedError" || name === "AbortError") return;
				// NotSupportedError / error lain saat memuat klip → klip gagal dimuat.
				setIsPlaying(false);
				setPlaybackFailed(true);
			});
		}

		return () => {
			cancelled = true;
			audio.pause();
			audio.removeEventListener("play", onPlay);
			audio.removeEventListener("pause", onPause);
			audio.removeEventListener("ended", onEnded);
			audio.removeEventListener("error", onError);
			audio.removeAttribute("src");
			audio.load();
			if (audioRef.current === audio) audioRef.current = null;
		};
	}, [clip]);

	// Preload Klip Suara Ronde berikutnya.
	useEffect(() => {
		if (!challenge || typeof Audio === "undefined") return;
		const nextRound = challenge.rounds[currentIndex + 1];
		if (!nextRound) return;
		const nextClip = clipById.get(nextRound.clipId);
		if (!nextClip) return;
		const preload = new Audio();
		preload.preload = "auto";
		preload.src = nextClip.audioFile;
		return () => {
			preload.removeAttribute("src");
		};
	}, [challenge, currentIndex]);

	const handlePlayRejection = useCallback((error: unknown) => {
		setIsPlaying(false);
		const name =
			error && typeof error === "object" && "name" in error
				? (error as { name?: string }).name
				: undefined;
		if (name === "NotSupportedError") setPlaybackFailed(true);
	}, []);

	const togglePlayback = useCallback(() => {
		const audio = audioRef.current;
		if (!audio) return;
		if (!audio.paused) {
			audio.pause();
			return;
		}
		if (audio.ended || audio.currentTime >= (audio.duration || 0)) {
			audio.currentTime = 0;
		}
		void audio.play().catch(handlePlayRejection);
	}, [handlePlayRejection]);

	const replay = useCallback(() => {
		const audio = audioRef.current;
		if (!audio) return;
		try {
			audio.currentTime = 0;
		} catch {
			// Abaikan bila metadata belum siap; play() tetap mencoba dari awal.
		}
		void audio.play().catch(handlePlayRejection);
	}, [handlePlayRejection]);

	const handleSelect = (
		optionClipId: string,
		event: MouseEvent<HTMLButtonElement>,
	) => {
		if (outcome) return;
		const answerOutcome = answer(optionClipId);
		if (!answerOutcome) return;
		const rect = event.currentTarget.getBoundingClientRect();
		audioRef.current?.pause();
		playSfxList(sfxForAnswer(answerOutcome));
		if (answerOutcome.isCorrect) {
			setConfetti((prev) => ({
				trigger: (prev?.trigger ?? 0) + 1,
				origin: {
					x: rect.left + rect.width / 2,
					y: rect.top + rect.height / 2,
				},
			}));
		}
	};

	const handleNext = () => {
		const finished = nextRound();
		if (finished) {
			// Sinkron di gestur klik "Lihat Hasil" agar diizinkan kebijakan autoplay.
			playResultSfx(finished);
			navigate({ to: "/hasil" });
		}
	};

	if (!session || !round || !clip || !scoreState) {
		return (
			<div className="flex min-h-dvh flex-col overflow-x-clip bg-bg text-ink">
				<Nav />
				<div aria-busy="true" className="flex-1" />
			</div>
		);
	}

	const currentNumber = session.currentIndex + 1;
	const last = isLastRound(session);
	const caption = playbackFailed
		? t(locale, "audioLoadFailed")
		: isPlaying
			? t(locale, "playingCaption")
			: hasPlayed
				? t(locale, "pausedCaption")
				: t(locale, "tapPlayCaption");

	const correctClip = outcome ? getClip(outcome.correctClipId) : null;
	const feedbackTitle =
		outcome && correctClip
			? outcome.isCorrect
				? t(locale, "correctWithAnswer", { answer: correctClip.answer[locale] })
				: t(locale, "wrongWithAnswer", { answer: correctClip.answer[locale] })
			: "";
	const feedbackDetail = outcome
		? outcome.isCorrect
			? outcome.bonus
				? `${t(locale, "bonusStreak", { streak: outcome.scoreAfter.streak })} ${t(locale, "scoreNow", { score: outcome.scoreAfter.score })}`
				: t(locale, "correctDetail", {
						streak: outcome.scoreAfter.streak,
						score: outcome.scoreAfter.score,
					})
			: t(locale, "wrongDetail", { score: outcome.scoreAfter.score })
		: "";

	return (
		<div className="flex min-h-dvh flex-col overflow-x-clip bg-bg text-ink">
			<Nav />
			<main
				key={`round-${session.currentIndex}`}
				className={`anim-round mx-auto flex w-full flex-1 flex-col gap-[9px] px-5 pt-4 pb-3 lg:w-[760px] lg:px-0 lg:pt-1 ${
					outcome ? "lg:gap-2.5 lg:pb-4" : "lg:gap-4 lg:pb-8"
				}`}
			>
				<div className="flex w-full items-center justify-between gap-3">
					<div className="relative inline-flex">
						<HudPill
							key={`score-${scoreState.score}`}
							icon={
								<IconStar
									size={17}
									strokeWidth={2.4}
									className="lg:h-[18px] lg:w-[18px]"
								/>
							}
							label={t(locale, "scorePill", { score: scoreState.score })}
							tone="score"
							wrapperClassName={
								outcome?.isCorrect && scoreState.score > 0 ? "hud-bump" : ""
							}
						/>
						{outcome?.isCorrect ? (
							<span
								key={`gain-${session.currentIndex}`}
								aria-hidden="true"
								className="float-chip font-display text-sm font-bold text-green-strong"
							>
								+{outcome.bonus ? 2 : 1}
							</span>
						) : null}
					</div>

					<div className="relative inline-flex">
						<HudPill
							key={`streak-${scoreState.streak}`}
							icon={
								<IconFlame
									size={17}
									strokeWidth={2.4}
									className={`lg:h-[18px] lg:w-[18px] ${outcome?.bonus ? "flame-sway" : ""}`}
								/>
							}
							label={t(locale, "streakPill", { streak: scoreState.streak })}
							tone={scoreState.streak > 0 ? "streak-active" : "streak-zero"}
							wrapperClassName={outcome?.bonus ? "hud-wiggle" : ""}
						/>
						{outcome?.bonus ? (
							<span
								aria-hidden="true"
								className="anim-badge-pop absolute -top-2 right-1 rounded-full border-2 border-ink bg-yellow px-2 py-0.5 font-display text-xs font-bold text-ink shadow-hard"
							>
								{t(locale, "bonusBadge")}
							</span>
						) : null}
					</div>
				</div>

				<h1
					ref={headingRef}
					tabIndex={-1}
					className="focus-ring rounded-xl text-center font-display text-[26px] leading-tight font-bold text-ink lg:text-[40px]"
				>
					{t(locale, "roundOf", { current: currentNumber, total: TOTAL_ROUNDS })}
				</h1>

				<RoundDots
					current={session.currentIndex}
					total={TOTAL_ROUNDS}
					ariaLabel={t(locale, "roundProgressAria", {
						current: currentNumber,
						total: TOTAL_ROUNDS,
					})}
				/>

				<section
					className={`flex w-full flex-col gap-2 rounded-[28px] border-2 border-ink bg-yellow px-[18px] py-[14px] text-ink shadow-hard lg:rounded-[32px] ${
						outcome ? "lg:gap-3 lg:p-5" : "lg:gap-[18px] lg:p-7"
					}`}
				>
					<div className="flex justify-center">
						<PlayButton
							playing={isPlaying}
							onClick={togglePlayback}
							ariaLabel={
								isPlaying
									? t(locale, "pauseAudioAria")
									: t(locale, "playAudioAria")
							}
							size="lg"
						/>
					</div>
					<Waveform playing={isPlaying} />
					{outcome ? null : (
						<p
							aria-live="polite"
							className="text-center text-[13px] leading-snug font-extrabold text-ink lg:text-[15px]"
						>
							{caption}
						</p>
					)}
					<div className="flex justify-center">
						<Button
							variant="secondary"
							icon={<IconReplay size={18} strokeWidth={2.4} />}
							iconShift={false}
							onClick={replay}
							aria-label={t(locale, "replayAudioAria")}
						>
							{t(locale, "replay")}
						</Button>
					</div>
				</section>

				<h2 className="text-center font-display text-[22px] leading-tight font-bold text-ink lg:text-[26px]">
					{t(locale, "chooseAnswer")}
				</h2>

				<fieldset
					aria-label={t(locale, "optionsGroupAria")}
					className="m-0 grid w-full min-w-0 grid-cols-1 gap-2.5 border-0 p-0 lg:grid-cols-2 lg:gap-3"
				>
					{round.options.map((option, index) => {
						const optionClip = getClip(option.clipId);
						let state: OptionState = "default";
						if (outcome) {
							if (option.clipId === outcome.correctClipId) {
								state =
									option.clipId === outcome.selectedClipId
										? "correct"
										: "correct-pulse";
							} else if (option.clipId === outcome.selectedClipId) {
								state = "wrong";
							}
						}
						return (
							<OptionButton
								key={option.clipId}
								letter={String.fromCharCode(65 + index)}
								label={optionClip.answer[locale]}
								state={state}
								disabled={outcome !== null}
								onSelect={(event) => handleSelect(option.clipId, event)}
								className={outcome ? "" : "anim-fade-up"}
								style={{ "--i": index } as React.CSSProperties}
							/>
						);
					})}
				</fieldset>

				{outcome ? (
					<FeedbackCard
						correct={outcome.isCorrect}
						title={feedbackTitle}
						detail={feedbackDetail}
					/>
				) : (
					<p className="text-center text-[13px] leading-snug font-bold text-muted lg:text-sm">
						{t(locale, "hint")}
					</p>
				)}

				<div className="mt-auto flex w-full justify-center pt-1 lg:mt-0 lg:pt-2">
					{outcome ? (
						<Button
							key={`cta-${session.currentIndex}`}
							ref={nextButtonRef}
							className="anim-cta-pop w-full lg:w-auto"
							icon={<IconArrowRight size={20} strokeWidth={2.4} />}
							onClick={handleNext}
						>
							{last
								? t(locale, "toResults")
								: t(locale, "nextRound", { round: currentNumber + 1 })}
						</Button>
					) : null}
				</div>
			</main>

			<Confetti
				trigger={confetti?.trigger ?? 0}
				origin={confetti?.origin ?? null}
				count={12}
			/>
		</div>
	);
}
