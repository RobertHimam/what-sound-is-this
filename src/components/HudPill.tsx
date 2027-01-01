import type { ReactNode } from "react";

interface HudPillProps {
	icon: ReactNode;
	label: string;
	tone: "score" | "streak-active" | "streak-zero";
	iconClassName?: string;
	wrapperClassName?: string;
	ariaLive?: "polite" | "off";
}

export function HudPill({
	icon,
	label,
	tone,
	iconClassName = "",
	wrapperClassName = "",
	ariaLive = "off",
}: HudPillProps) {
	const toneClass = {
		score: "bg-best-bg",
		"streak-active": "bg-streak-bg",
		"streak-zero": "bg-streak-zero",
	}[tone];

	return (
		<div className={wrapperClassName}>
			<div
				aria-live={ariaLive === "polite" ? "polite" : undefined}
				className={`relative inline-flex items-center gap-[7px] rounded-full border-2 border-ink px-3.5 py-[9px] font-display text-[15px] font-bold text-ink lg:gap-2 lg:px-4 lg:py-2.5 lg:text-base ${toneClass}`}
			>
				<span aria-hidden="true" className={`inline-flex ${iconClassName}`}>
					{icon}
				</span>
				<span>{label}</span>
			</div>
		</div>
	);
}
