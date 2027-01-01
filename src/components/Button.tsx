import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: "primary" | "secondary";
	icon?: ReactNode;
	children: ReactNode;
	/** Animasi napas untuk CTA utama di Beranda. */
	breathe?: boolean;
	iconShift?: boolean;
	ref?: Ref<HTMLButtonElement>;
}

export function Button({
	variant = "primary",
	icon,
	children,
	className = "",
	breathe = false,
	iconShift = true,
	type = "button",
	ref,
	...props
}: ButtonProps) {
	const base =
		"pressable focus-ring inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-ink shadow-hard leading-none disabled:cursor-not-allowed disabled:opacity-60";
	const variants = {
		primary:
			"gap-2.5 bg-coral-dark px-7 py-4 font-display text-[19px] font-bold text-white hover:brightness-95",
		secondary:
			"gap-2 bg-card px-5 py-3 font-display text-base font-bold text-ink hover:bg-bg",
	};
	return (
		<button
			ref={ref}
			type={type}
			className={`${base} ${variants[variant]} ${breathe ? "cta-breathe" : ""} ${className}`}
			{...props}
		>
			{icon ? (
				<span
					aria-hidden="true"
					className={`inline-flex shrink-0 items-center justify-center ${iconShift ? "arrow-shift" : ""}`}
				>
					{icon}
				</span>
			) : null}
			<span>{children}</span>
		</button>
	);
}
