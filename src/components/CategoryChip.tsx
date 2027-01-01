import type { ReactNode } from "react";
import { categoryName } from "../lib/i18n";
import { useGame } from "../state/game";
import { IconCar, IconPaw, IconTree, IconWrench } from "./icons";

const CATEGORY_STYLE: Record<string, { icon: ReactNode; color: string }> = {
	animals: {
		icon: <IconPaw size={15} className="lg:h-[19px] lg:w-[19px]" />,
		color: "text-coral",
	},
	tools: {
		icon: <IconWrench size={15} className="lg:h-[19px] lg:w-[19px]" />,
		color: "text-teal",
	},
	nature: {
		icon: <IconTree size={15} className="lg:h-[19px] lg:w-[19px]" />,
		color: "text-green",
	},
	vehicles: {
		icon: <IconCar size={15} className="lg:h-[19px] lg:w-[19px]" />,
		color: "text-violet",
	},
};

export const CATEGORY_IDS = ["animals", "tools", "nature", "vehicles"] as const;

export function CategoryChip({
	categoryId,
	size = "sm",
}: {
	categoryId: string;
	size?: "sm" | "lg";
}) {
	const { locale } = useGame();
	const style = CATEGORY_STYLE[categoryId] ?? CATEGORY_STYLE.animals;
	const large = size === "lg";

	return (
		<span
			className={`inline-flex items-center rounded-full border-2 border-line bg-card font-extrabold text-ink ${
				large
					? "gap-2 px-4 py-[10px] text-[15px]"
					: "gap-1 px-2 py-[7px] text-xs"
			}`}
		>
			<span aria-hidden="true" className={style.color}>
				{style.icon}
			</span>
			{categoryName(locale, categoryId)}
		</span>
	);
}
