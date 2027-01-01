import { IconCheck, IconX } from "./icons";

interface FeedbackCardProps {
	correct: boolean;
	title: string;
	detail: string;
}

export function FeedbackCard({ correct, title, detail }: FeedbackCardProps) {
	return (
		<output
			aria-live="polite"
			className={`anim-slide-up flex w-full items-center gap-3 rounded-[22px] border-2 px-3 py-[11px] lg:gap-3.5 lg:px-[18px] lg:py-[18px] ${
				correct ? "border-green-strong bg-green-bg" : "border-red-strong bg-red-bg"
			}`}
		>
			<span
				aria-hidden="true"
				className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${
					correct ? "bg-green-strong" : "bg-red-strong"
				}`}
			>
				{correct ? (
					<IconCheck size={22} strokeWidth={2.8} />
				) : (
					<IconX size={22} strokeWidth={2.8} />
				)}
			</span>
			<div className="flex min-w-0 flex-1 flex-col gap-[2px]">
				<p className="font-display text-[15px] leading-snug font-bold text-ink">
					{title}
				</p>
				<p className="text-sm leading-snug font-bold text-muted">{detail}</p>
			</div>
		</output>
	);
}
