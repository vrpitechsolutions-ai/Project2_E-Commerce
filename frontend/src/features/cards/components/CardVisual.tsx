import { Landmark, Wifi } from "lucide-react";
import type { CardTheme } from "../types/card.types";

interface CardVisualProps {
  theme: CardTheme;
  brandTopLeft: string;
  brandTopRight: string;
  lastFour: string;
  cardholder: string;
  networkLabel: string;
  materialCaption: string;
}

const THEME_STYLES: Record<
  CardTheme,
  { container: string; text: string; muted: string; chip: string }
> = {
  obsidian: {
    container:
      "bg-gradient-to-br from-[#1b1d24] via-[#262932] to-[#101116] border-[#3a3d47]",
    text: "text-white",
    muted: "text-slate-300",
    chip: "from-[#f3d88b] via-[#d7b65d] to-[#9b7a29]",
  },
  navy: {
    container:
      "bg-gradient-to-br from-[#10264a] via-[#173668] to-[#0a1933] border-[#264b85]",
    text: "text-white",
    muted: "text-blue-200",
    chip: "from-[#f3d88b] via-[#d7b65d] to-[#9b7a29]",
  },
  gold: {
    container:
      "bg-gradient-to-br from-[#e2c675] via-[#cca64b] to-[#a37e28] border-[#ecd48e]",
    text: "text-[#1d222e]",
    muted: "text-[#3d3724]",
    chip: "from-[#f7e7b4] via-[#e4c673] to-[#b59037]",
  },
  emerald: {
    container:
      "bg-gradient-to-br from-[#0c3c2b] via-[#11523b] to-[#07261b] border-[#1f6a50]",
    text: "text-white",
    muted: "text-emerald-200",
    chip: "from-[#f3d88b] via-[#d7b65d] to-[#9b7a29]",
  },
};

export default function CardVisual({
  theme,
  brandTopLeft,
  brandTopRight,
  lastFour,
  cardholder,
  networkLabel,
  materialCaption,
}: CardVisualProps) {
  const styles = THEME_STYLES[theme];

  return (
    <div className="flex w-full shrink-0 flex-col items-center sm:w-[205px]">
      <div
        className={`relative flex aspect-[1.58/1] w-full max-w-[240px] flex-col justify-between overflow-hidden rounded-xl border p-3.5 shadow-md sm:max-w-none ${styles.container} ${styles.text}`}
      >
        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/5 blur-xl" />

        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Landmark size={11} className="shrink-0 text-[#e7c66e]" />
            <span className="text-[10px] font-bold tracking-wider">
              {brandTopLeft}
            </span>
          </div>
          <span className={`text-right text-[8px] font-semibold tracking-wider ${styles.muted}`}>
            {brandTopRight}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`h-6 w-8 rounded-[5px] border border-black/15 bg-gradient-to-br shadow-inner ${styles.chip}`}
          />
          <Wifi size={12} className={`rotate-90 opacity-80 ${styles.muted}`} />
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[10px] tracking-[0.16em] opacity-90">
            •••• •••• {lastFour}
          </p>
          <div className="flex items-center justify-between gap-2 text-[7.5px] font-semibold tracking-wider">
            <span className={`truncate ${styles.muted}`}>{cardholder}</span>
            <span className="shrink-0">{networkLabel}</span>
          </div>
        </div>
      </div>

      <p className="mt-2.5 max-w-[200px] text-center text-[8.5px] font-semibold uppercase leading-relaxed tracking-wider text-slate-400">
        {materialCaption}
      </p>
    </div>
  );
}
