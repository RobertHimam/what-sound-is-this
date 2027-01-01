import type { ReactNode, SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function IconBase({
	size = 20,
	strokeWidth = 2.2,
	children,
	...props
}: IconProps & { children: ReactNode }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			{...props}
		>
			{children}
		</svg>
	);
}

export function IconVolume(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M11 5 6 9H2v6h4l5 4V5Z" />
			<path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
			<path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
		</IconBase>
	);
}

export function IconHeadphones(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
		</IconBase>
	);
}

export function IconPlay(props: IconProps) {
	return (
		<IconBase {...props}>
			<polygon points="6 3 20 12 6 21 6 3" />
		</IconBase>
	);
}

export function IconPause(props: IconProps) {
	return (
		<IconBase {...props}>
			<rect x="6" y="4" width="4" height="16" rx="1.5" />
			<rect x="14" y="4" width="4" height="16" rx="1.5" />
		</IconBase>
	);
}

export function IconReplay(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
			<path d="M3 3v5h5" />
		</IconBase>
	);
}

export function IconStar(props: IconProps) {
	return (
		<IconBase {...props}>
			<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
		</IconBase>
	);
}

export function IconFlame(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
		</IconBase>
	);
}

export function IconPaw(props: IconProps) {
	return (
		<IconBase {...props}>
			<circle cx="11" cy="4" r="2" />
			<circle cx="18" cy="8" r="2" />
			<circle cx="20" cy="16" r="2" />
			<path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
		</IconBase>
	);
}

export function IconWrench(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
		</IconBase>
	);
}

export function IconTree(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z" />
			<path d="M12 22v-3" />
		</IconBase>
	);
}

export function IconCar(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
			<circle cx="7" cy="17" r="2" />
			<path d="M9 17h6" />
			<circle cx="17" cy="17" r="2" />
		</IconBase>
	);
}

export function IconTrophy(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
			<path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
			<path d="M4 22h16" />
			<path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
			<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
			<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
		</IconBase>
	);
}

export function IconCheck(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M20 6 9 17l-5-5" />
		</IconBase>
	);
}

export function IconX(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</IconBase>
	);
}

export function IconArrowRight(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M5 12h14" />
			<path d="m12 5 7 7-7 7" />
		</IconBase>
	);
}

export function IconSparkles(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
			<path d="M20 3v4" />
			<path d="M22 5h-4" />
			<path d="M4 17v2" />
			<path d="M5 18H3" />
		</IconBase>
	);
}

export function IconTimerOff(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M10 2h4" />
			<path d="M12 14v-3" />
			<circle cx="12" cy="14" r="8" />
			<path d="m2 2 20 20" />
		</IconBase>
	);
}

export function IconUserX(props: IconProps) {
	return (
		<IconBase {...props}>
			<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
			<circle cx="9" cy="7" r="4" />
			<path d="m17 8 5 5" />
			<path d="m22 8-5 5" />
		</IconBase>
	);
}
