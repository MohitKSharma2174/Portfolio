import type { ReactNode } from "react";
import { CursorTypewriter } from "@/components/motion/CursorTypewriter";
import type { CursorPersonaName } from "@/components/motion/FigmaCursor";

interface SectionHeaderProps {
  index: string;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  cursorPersona?: CursorPersonaName;
  subtitlePersona?: CursorPersonaName;
  active?: boolean;
  skipImmediately?: boolean;
  isMobile?: boolean;
}

export function SectionHeader({
  index,
  title,
  subtitle,
  rightSlot,
  cursorPersona,
  subtitlePersona,
  active = false,
  skipImmediately = true,
  isMobile = false,
}: SectionHeaderProps) {
  return (
    <div className="mb-5">
      <div className="relative flex items-center justify-between gap-3">
        {/* Desktop left-gutter index number outside the vertical column border */}
        <span
          aria-hidden="true"
          className="hidden min-[840px]:block absolute right-full mr-6 top-1/2 -translate-y-1/2 font-mono text-xs tracking-wider text-[#63636E] select-none"
        >
          {index}
        </span>

        <div className="flex items-center gap-2.5 min-w-0">
          {/* Inline index for mobile & narrow tablet viewports */}
          <span className="inline-flex min-[840px]:hidden font-mono text-xs tracking-wider text-[#63636E]">
            {index}
          </span>

          {cursorPersona ? (
            <CursorTypewriter
              as="h2"
              text={title}
              persona={cursorPersona}
              speed="heading"
              msPerChar={55}
              active={active}
              skipImmediately={skipImmediately}
              isMobile={isMobile}
              delayMs={0}
              className="font-mono text-xs sm:text-[13px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA]"
            />
          ) : (
            <h2 className="font-mono text-xs sm:text-[13px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA] truncate">
              {title}
            </h2>
          )}
        </div>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      {subtitle ? (
        subtitlePersona ? (
          <CursorTypewriter
            as="p"
            text={subtitle}
            persona={subtitlePersona}
            speed="body"
            msPerChar={16}
            active={active}
            skipImmediately={skipImmediately}
            isMobile={isMobile}
            delayMs={120}
            className="mt-1.5 font-mono text-[11px] text-[#63636E]"
          />
        ) : (
          <p className="mt-1.5 font-mono text-[11px] text-[#63636E]">
            {subtitle}
          </p>
        )
      ) : null}
    </div>
  );
}
