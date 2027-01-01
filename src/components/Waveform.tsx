import type { CSSProperties } from "react";

const MOBILE_HEIGHTS = [
	11, 21, 32, 16, 27, 38, 19, 31, 14, 25, 36, 17, 10, 22, 30, 15, 20, 12,
];
const DESKTOP_HEIGHTS = [
	14, 28, 44, 20, 36, 54, 26, 46, 18, 38, 58, 30, 16, 40, 24, 34, 20, 30,
];

const BARS = MOBILE_HEIGHTS.map((mobileHeight, index) => ({
	id: `bar-${index + 1}`,
	mobileHeight,
	desktopHeight: DESKTOP_HEIGHTS[index],
	order: index,
}));

interface WaveformProps {
	playing?: boolean;
	className?: string;
}

export function Waveform({ playing = false, className = "" }: WaveformProps) {
	return (
		<div
			aria-hidden="true"
			data-playing={playing ? "true" : "false"}
			className={`wave ${className}`}
		>
			{BARS.map((bar) => (
				<span
					key={bar.id}
					className="wave-bar"
					style={
						{
							"--i": bar.order,
							"--hm": bar.mobileHeight,
							"--hd": bar.desktopHeight,
						} as CSSProperties
					}
				/>
			))}
		</div>
	);
}
