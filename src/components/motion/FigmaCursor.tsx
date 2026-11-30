"use client";

export type CursorPersonaName =
  | "Kai"
  | "June"
  | "Mira"
  | "Nora"
  | "Rory"
  | "Leo"
  | "Tara";

export interface CursorPersonaConfig {
  name: CursorPersonaName;
  color: string;
  tint: string;
}

export const CURSOR_PERSONAS: Record<CursorPersonaName, CursorPersonaConfig> = {
  Kai: {
    name: "Kai",
    color: "#38BDF8",
    tint: "rgba(56, 189, 248, 0.08)",
  },
  June: {
    name: "June",
    color: "#4ADE80",
    tint: "rgba(74, 222, 128, 0.08)",
  },
  Mira: {
    name: "Mira",
    color: "#FB7185",
    tint: "rgba(251, 113, 133, 0.08)",
  },
  Nora: {
    name: "Nora",
    color: "#A78BFA",
    tint: "rgba(167, 139, 250, 0.08)",
  },
  Rory: {
    name: "Rory",
    color: "#F59E0B",
    tint: "rgba(245, 158, 11, 0.08)",
  },
  Leo: {
    name: "Leo",
    color: "#2DD4BF",
    tint: "rgba(45, 212, 191, 0.08)",
  },
  Tara: {
    name: "Tara",
    color: "#F472B6",
    tint: "rgba(244, 114, 182, 0.08)",
  },
};

interface FigmaCursorProps {
  persona: CursorPersonaName;
  flipLabelLeft?: boolean;
  className?: string;
}

export function FigmaCursor({
  persona,
  flipLabelLeft = false,
  className = "",
}: FigmaCursorProps) {
  const { name, color } = CURSOR_PERSONAS[persona];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-start ${className}`}
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 18 18"
        fill="none"
        className="shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
      >
        <path
          d="M2.2 1.8L15.2 7.1L9.6 9.6L7.1 15.2L2.2 1.8Z"
          fill={color}
          stroke="#09090B"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>

      <span
        data-cursor-name={name}
        style={{ backgroundColor: color }}
        className={`mt-3 normal-case font-mono text-[10px] font-semibold tracking-tight px-2 py-0.5 rounded-full text-zinc-950 shadow-md whitespace-nowrap leading-none after:content-[attr(data-cursor-name)] ${
          flipLabelLeft ? "-ml-12" : "-ml-0.5"
        }`}
      />
    </div>
  );
}
