"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { emitMotionEvent } from "@/lib/motionEvents";

export type InteractivePhrase =
  | "C++"
  | "backend architectures"
  | "video games"
  | "sketching"
  | "painting";

interface PhraseMeta {
  badge: string;
  accent: "amber" | "blue" | "violet" | "emerald" | "rose";
}

const PHRASE_META: Record<InteractivePhrase, PhraseMeta> = {
  "C++": {
    badge: "150+ DSA · STL & Algorithms",
    accent: "amber",
  },
  "backend architectures": {
    badge: "FastAPI · PostgreSQL · Multi-tenant JWT",
    accent: "blue",
  },
  "video games": {
    badge: "Off-duty RPGs & FPS",
    accent: "violet",
  },
  sketching: {
    badge: "Graphite & Ink",
    accent: "emerald",
  },
  painting: {
    badge: "Color & Canvas",
    accent: "rose",
  },
};

const PILL_STYLES: Record<PhraseMeta["accent"], string> = {
  amber:
    "border-amber-500/45 bg-[#12100B]/95 text-amber-200 shadow-[0_6px_20px_rgba(245,158,11,0.18)]",
  blue: "border-blue-400/45 bg-[#0C121C]/95 text-blue-200 shadow-[0_6px_20px_rgba(96,165,250,0.18)]",
  violet:
    "border-violet-400/45 bg-[#13101C]/95 text-violet-200 shadow-[0_6px_20px_rgba(167,139,250,0.18)]",
  emerald:
    "border-emerald-400/40 bg-[#0C1612]/95 text-emerald-200 shadow-[0_6px_20px_rgba(74,222,128,0.16)]",
  rose: "border-rose-400/45 bg-[#1A0E12]/95 text-rose-200 shadow-[0_6px_20px_rgba(251,113,133,0.18)]",
};

interface InteractiveWordProps {
  word: InteractivePhrase;
}

export function InteractiveWord({ word }: InteractiveWordProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [nudgeX, setNudgeX] = useState(0);
  const meta = PHRASE_META[word];

  const computeHorizontalClamp = useCallback(() => {
    if (!triggerRef.current || typeof window === "undefined") return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHalf = Math.min(130, Math.max(75, meta.badge.length * 3.4 + 22));
    const centerX = rect.left + rect.width / 2;
    const minCenter = 12 + estimatedHalf;
    const maxCenter = window.innerWidth - 12 - estimatedHalf;

    if (centerX < minCenter) {
      setNudgeX(Math.round(minCenter - centerX));
    } else if (centerX > maxCenter) {
      setNudgeX(Math.round(maxCenter - centerX));
    } else {
      setNudgeX(0);
    }
  }, [meta.badge.length]);

  const activate = useCallback(() => {
    computeHorizontalClamp();
    setOpen(true);
    emitMotionEvent("hover-tick", { label: word });
  }, [computeHorizontalClamp, word]);

  const deactivate = useCallback(() => {
    setOpen(false);
  }, []);

  const toggleTap = useCallback(() => {
    if (open) {
      setOpen(false);
    } else {
      activate();
    }
  }, [activate, open]);

  return (
    <span
      ref={triggerRef}
      data-interactive-word={word}
      tabIndex={0}
      role="button"
      aria-expanded={open}
      onMouseEnter={activate}
      onMouseLeave={deactivate}
      onFocus={activate}
      onBlur={deactivate}
      onClick={toggleTap}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleTap();
        } else if (e.key === "Escape") {
          setOpen(false);
        }
      }}
      className="relative inline-block cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/60 rounded-sm"
    >
      {/* Painting warm brushstroke sweep behind word */}
      {word === "painting" ? (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: open ? 1 : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          style={{ originX: 0 }}
          className="pointer-events-none absolute -inset-x-1 inset-y-0.5 rounded bg-gradient-to-r from-amber-500/25 via-rose-400/25 to-amber-500/20"
        />
      ) : null}

      <span
        className={`relative z-10 font-medium transition-colors duration-150 ${
          word === "C++"
            ? `border-b border-dashed ${
                open
                  ? "border-amber-400 text-amber-300"
                  : "border-amber-500/50 text-[#F4F4F5]"
              }`
            : word === "backend architectures"
              ? `border-b border-dotted ${
                  open
                    ? "border-blue-400 text-blue-300"
                    : "border-blue-400/45 text-[#F4F4F5]"
                }`
              : word === "video games"
                ? open
                  ? "text-violet-300 drop-shadow-[0_0_8px_rgba(167,139,250,0.45)]"
                  : "border-b border-dotted border-violet-400/40 text-[#F4F4F5]"
                : word === "sketching"
                  ? open
                    ? "text-emerald-300"
                    : "text-[#F4F4F5]"
                  : open
                    ? "text-rose-200"
                    : "border-b border-dotted border-rose-400/45 text-[#F4F4F5]"
        }`}
      >
        {word}
      </span>

      {/* Sketching animated hand-drawn wavy SVG underline */}
      {word === "sketching" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 84 8"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 -bottom-1 w-full h-[6px]"
        >
          <path
            d="M1 4.5 Q 10 1.5, 21 4.5 T 42 4.5 T 63 4.5 T 83 4.5"
            fill="none"
            stroke="rgba(74, 222, 128, 0.35)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <motion.path
            d="M1 4.5 Q 10 1.5, 21 4.5 T 42 4.5 T 63 4.5 T 83 4.5"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: open ? 1 : 0, opacity: open ? 1 : 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          />
        </svg>
      ) : null}

      {/* Floating micro-pill clamped safely within viewport */}
      <AnimatePresence>
        {open ? (
          <span
            style={{ marginLeft: nudgeX }}
            className="pointer-events-none absolute left-1/2 bottom-full mb-2 -translate-x-1/2 z-40"
          >
            <motion.span
              role="tooltip"
              initial={{ opacity: 0, y: 4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 3, scale: 0.97 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wide px-2.5 py-1 rounded-md border backdrop-blur-md whitespace-nowrap ${PILL_STYLES[meta.accent]}`}
            >
              {word === "video games" ? (
                <Gamepad2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{meta.badge}</span>
            </motion.span>
          </span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
