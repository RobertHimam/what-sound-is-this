import { useEffect, useRef, useState } from "react";

export interface ConfettiOrigin {
	x: number;
	y: number;
}

interface ConfettiProps {
	trigger: number;
	origin: ConfettiOrigin | null;
	count?: number;
	big?: boolean;
}

interface Piece {
	id: string;
	dx: number;
	dy: number;
	rot: number;
	color: string;
	size: number;
	round: boolean;
	delay: number;
}

const COLORS = [
	"var(--color-coral)",
	"var(--color-yellow)",
	"var(--color-teal)",
	"var(--color-green)",
];

function makePieces(seedValue: number, count: number, big: boolean): Piece[] {
	let seed = (seedValue * 9301 + 49297) % 233280;
	const rand = () => {
		seed = (seed * 9301 + 49297) % 233280;
		return seed / 233280;
	};
	return Array.from({ length: count }, (_, index) => {
		const angle = (Math.PI * 2 * index) / count + (rand() - 0.5) * 0.6;
		const distance = (big ? 110 : 70) + rand() * (big ? 120 : 80);
		return {
			id: `${seedValue}-${index}`,
			dx: Math.cos(angle) * distance,
			dy: Math.sin(angle) * distance - 18,
			rot: (rand() - 0.5) * 540,
			color: COLORS[index % COLORS.length],
			size: 6 + Math.round(rand() * 5),
			round: rand() > 0.6,
			delay: Math.round(rand() * 40),
		};
	});
}

/** Ledakan confetti satu kali. Overlay fixed, pointer-events none, auto-cleanup < 900 ms. */
export function Confetti({
	trigger,
	origin,
	count = 12,
	big = false,
}: ConfettiProps) {
	const [pieces, setPieces] = useState<Piece[]>([]);
	const piecesRef = useRef<Piece[]>([]);
	piecesRef.current = pieces;

	useEffect(() => {
		if (!trigger || !origin) return;
		const reduced =
			typeof window !== "undefined" &&
			typeof window.matchMedia === "function" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (reduced) return;

		setPieces(makePieces(trigger, count, big));
		const timer = window.setTimeout(() => setPieces([]), 880);
		return () => window.clearTimeout(timer);
	}, [trigger, origin, count, big]);

	if (!origin || pieces.length === 0) return null;

	return (
		<div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
			{pieces.map((piece) => (
				<span
					key={piece.id}
					className="confetti-piece"
					style={
						{
							left: origin.x,
							top: origin.y,
							width: piece.size,
							height: piece.round ? piece.size : piece.size * 1.4,
							backgroundColor: piece.color,
							borderRadius: piece.round ? "999px" : "2px",
							animationDelay: `${piece.delay}ms`,
							"--dx": `${piece.dx}px`,
							"--dy": `${piece.dy}px`,
							"--rot": `${piece.rot}deg`,
						} as React.CSSProperties
					}
				/>
			))}
		</div>
	);
}
