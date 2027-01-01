import type { MouseEvent } from "react";
import { IconCheck, IconX } from "./icons";

export type OptionState = "default" | "correct" | "wrong" | "correct-pulse";

interface OptionButtonProps {
	letter: string;
	label: string;
	state: OptionState;
	/** Setelah dijawab: tombol tetap bisa difokus (aria-disabled), klik diabaikan. */
	disabled?: boolean;
	onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
	className?: string;
	style?: React.CSSProperties;
}

export function OptionButton({
	letter,
	label,
	state,
	disabled = false,
	onSelect,
	className = "",
	style,
}: OptionButtonProps) {
	const isCorrect = state === "correct" || state === "correct-pulse";
	const isWrong = state === "wrong";

	const surface = isCorrect
		? "border-green-strong bg-green-bg"
		: isWrong
			? "border-red-strong bg-red-bg"
			: `border-line bg-card ${disabled ? "" : "hover:border-ink/40"}`;
	const badge = isCorrect
		? "bg-green-strong text-white"
		: isWrong
			? "bg-red-strong text-white"
			: "bg-best-bg text-ink";
	const motion = isCorrect
		? state === "correct"
			? "opt-correct"
			: "opt-pulse"
		: isWrong
			? "opt-wrong"
			: "";

	return (
		<button
			type="button"
			aria-disabled={disabled || undefined}
			onClick={(event) => {
				if (disabled) return;
				onSelect(event);
			}}
			style={style}
			className={`focus-ring flex w-full items-center gap-3 rounded-[20px] border-2 px-4 py-[13px] text-left ${
				disabled ? "cursor-default" : "pressable cursor-pointer"
			} ${surface} ${motion} ${className}`}
		>
			<span
				aria-hidden="true"
				className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-[17px] font-bold ${badge}`}
			>
				{letter}
			</span>
			<span className="min-w-0 flex-1 font-display text-lg leading-tight font-bold text-ink">
				{label}
			</span>
			{isCorrect ? (
				<span className="opt-badge-bounce inline-flex shrink-0 text-green-strong">
					<IconCheck size={24} strokeWidth={2.8} />
				</span>
			) : null}
			{isWrong ? (
				<span className="opt-badge-bounce inline-flex shrink-0 text-red-strong">
					<IconX size={24} strokeWidth={2.8} />
				</span>
			) : null}
		</button>
	);
}
