const DOT_POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface RoundDotsProps {
	current: number;
	total: number;
	ariaLabel: string;
}

export function RoundDots({ current, total, ariaLabel }: RoundDotsProps) {
	const dots = DOT_POSITIONS.slice(0, total);
	return (
		<div
			role="progressbar"
			aria-valuemin={1}
			aria-valuemax={total}
			aria-valuenow={current + 1}
			aria-valuetext={ariaLabel}
			aria-label={ariaLabel}
			className="flex items-center justify-center gap-1.5 lg:gap-[7px]"
		>
			{dots.map((position) => {
				const index = position - 1;
				if (index === current) {
					return (
						<span
							key={`dot-${position}`}
							aria-hidden="true"
							className="dot-active h-2.5 w-[30px] rounded-full bg-coral-dark lg:h-3 lg:w-[34px]"
						/>
					);
				}
				return (
					<span
						key={`dot-${position}`}
						aria-hidden="true"
						className={`h-2.5 w-2.5 rounded-full lg:h-3 lg:w-3 ${
							index < current ? "bg-green-strong" : "bg-dot-off"
						}`}
					/>
				);
			})}
		</div>
	);
}
