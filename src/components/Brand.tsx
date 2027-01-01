import { IconVolume } from "./icons";

export function Brand({ compact = false }: { compact?: boolean }) {
	return (
		<div className="flex items-center gap-2.5 lg:gap-3">
			<div className="logo-mark flex h-[42px] w-[42px] items-center justify-center rounded-[14px] border-2 border-ink bg-coral text-white shadow-hard lg:h-12 lg:w-12 lg:rounded-2xl">
				<IconVolume size={compact ? 22 : 22} strokeWidth={2.4} className="lg:h-[25px] lg:w-[25px]" />
			</div>
			<span className="font-display text-base leading-[1.15] font-bold text-ink lg:text-xl">
				What Sound
				<br className="lg:hidden" /> Is This
			</span>
		</div>
	);
}
