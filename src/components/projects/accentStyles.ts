import type { AccentColor } from "@/data/portfolio";

export interface AccentToken {
  badge: string;
  dot: string;
  borderHover: string;
  chip: string;
  glow: string;
  stroke: string;
}

export const ACCENT_TOKENS: Record<AccentColor, AccentToken> = {
  amber: {
    badge: "border-amber-500/45 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
    borderHover: "hover:border-amber-500/45",
    chip: "border-amber-500/35 bg-amber-500/10 text-amber-200",
    glow: "from-amber-500/15 via-amber-500/[0.03] to-transparent",
    stroke: "text-amber-400",
  },
  blue: {
    badge: "border-blue-400/35 bg-blue-400/10 text-blue-300",
    dot: "bg-blue-400",
    borderHover: "hover:border-blue-400/40",
    chip: "border-blue-400/30 bg-blue-400/10 text-blue-200",
    glow: "from-blue-400/15 via-blue-400/[0.03] to-transparent",
    stroke: "text-blue-400",
  },
  emerald: {
    badge: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
    borderHover: "hover:border-emerald-400/40",
    chip: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
    glow: "from-emerald-400/15 via-emerald-400/[0.03] to-transparent",
    stroke: "text-emerald-400",
  },
};
