import { t } from "../lib/i18n";
import { useGame } from "../state/game";
import type { Locale } from "../types/domain";

const OPTIONS: readonly { value: Locale; label: string }[] = [
	{ value: "id", label: "ID" },
	{ value: "en", label: "EN" },
];

export function LanguageToggle() {
	const { locale, setLocale } = useGame();

	return (
		<fieldset
			aria-label={t(locale, "languageToggleAria")}
			className="relative m-0 inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-line bg-card p-1"
		>
			<span
				aria-hidden="true"
				className="pointer-events-none absolute top-1 bottom-1 left-1 w-[50px] rounded-full bg-ink transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
				style={{
					transform: locale === "en" ? "translateX(54px)" : "translateX(0)",
				}}
			/>
			{OPTIONS.map((option) => {
				const active = locale === option.value;
				return (
					<button
						key={option.value}
						type="button"
						aria-pressed={active}
						aria-label={`${t(
							locale,
							option.value === "id" ? "languageId" : "languageEn",
						)} (${option.label})`}
						onClick={() => setLocale(option.value)}
						className={`focus-ring relative z-10 w-[50px] cursor-pointer rounded-full py-[6px] text-center text-sm leading-[1.4] font-extrabold transition-colors duration-180 ${
							active ? "text-white" : "text-muted hover:text-ink"
						}`}
					>
						{option.label}
					</button>
				);
			})}
		</fieldset>
	);
}
