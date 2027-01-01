import { IconPause, IconPlay } from "./icons";

interface PlayButtonProps {
	playing: boolean;
	onClick: () => void;
	ariaLabel: string;
	size?: "sm" | "lg";
}

export function PlayButton({
	playing,
	onClick,
	ariaLabel,
	size = "lg",
}: PlayButtonProps) {
	return (
		<button
			type="button"
			aria-label={ariaLabel}
			onClick={onClick}
			className={`pressable focus-ring flex shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-coral-dark text-white shadow-hard ${
				size === "lg"
					? "h-[60px] w-[60px]"
					: "h-[58px] w-[58px]"
			} lg:h-24 lg:w-24`}
		>
			{playing ? (
				<IconPause
					size={size === "lg" ? 34 : 32}
					className="lg:h-10 lg:w-10"
					strokeWidth={2.4}
				/>
			) : (
				<IconPlay
					size={size === "lg" ? 34 : 32}
					className="translate-x-[1px] lg:h-10 lg:w-10"
					strokeWidth={2.4}
				/>
			)}
		</button>
	);
}
