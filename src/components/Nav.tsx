import { Link } from "@tanstack/react-router";
import { t } from "../lib/i18n";
import { MAX_SCORE } from "../lib/scoring";
import { useGame } from "../state/game";
import { Brand } from "./Brand";
import { IconTrophy } from "./icons";
import { LanguageToggle } from "./LanguageToggle";

/** Navigasi desktop (≥ lg): logo, pill Skor Terbaik opsional di Beranda, toggle bahasa. */
export function Nav({ showBestScore = false }: { showBestScore?: boolean }) {
	const { locale, bestScore } = useGame();

	return (
		<header className="hidden w-full items-center justify-between px-12 py-5 lg:flex">
			<Link
				to="/"
				aria-label={`${t(locale, "brand")} — ${t(locale, "backHome")}`}
				className="focus-ring rounded-2xl"
			>
				<Brand />
			</Link>
			<div className="flex items-center gap-4">
				{showBestScore ? (
					<div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-best-bg px-[18px] py-[10px] font-display text-[15px] font-bold text-ink">
						<IconTrophy
							size={18}
							strokeWidth={2.4}
							className="text-coral-dark"
						/>
						<span>
							{t(locale, "bestScorePill", {
								score: bestScore,
								max: MAX_SCORE,
							})}
						</span>
					</div>
				) : null}
				<LanguageToggle />
			</div>
		</header>
	);
}
