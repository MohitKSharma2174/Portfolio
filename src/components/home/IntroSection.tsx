"use client";

import { useMemo, type RefObject } from "react";
import { PORTFOLIO } from "@/data/portfolio";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { CursorTypewriter } from "@/components/motion/CursorTypewriter";
import {
  InteractiveWord,
  type InteractivePhrase,
} from "@/components/ui/InteractiveWord";

interface IntroSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  active: boolean;
  skipImmediately: boolean;
  isMobile: boolean;
}

const INTERACTIVE_PHRASES: readonly InteractivePhrase[] = [
  "C++",
  "backend architectures",
  "video games",
  "sketching",
  "painting",
];

const PHRASE_PATTERN = new RegExp(
  `(${INTERACTIVE_PHRASES.map((p) =>
    p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  ).join("|")})`,
  "g"
);

function renderInteractiveBioParagraph(paragraph: string, interactive: boolean) {
  const parts = paragraph.split(PHRASE_PATTERN);
  return parts.map((part, index) => {
    const isInteractive = INTERACTIVE_PHRASES.includes(part as InteractivePhrase);
    if (!isInteractive) {
      return <span key={index}>{part}</span>;
    }
    if (!interactive) {
      return (
        <span key={index} className="font-medium">
          {part}
        </span>
      );
    }
    return <InteractiveWord key={index} word={part as InteractivePhrase} />;
  });
}

export function IntroSection({
  sectionRef,
  active,
  skipImmediately,
  isMobile,
}: IntroSectionProps) {
  const { bioParagraphs } = PORTFOLIO.profile;
  const bioPlainText = useMemo(
    () => bioParagraphs.join("\n\n"),
    [bioParagraphs]
  );

  return (
    <section
      id="section-intro"
      ref={sectionRef}
      data-intro-target="intro"
      className="px-4 sm:px-6 py-8 sm:py-9"
    >
      <SectionHeader
        index="01"
        title="INTRODUCTION"
        cursorPersona="Nora"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
      />

      <CursorTypewriter
        as="div"
        text={bioPlainText}
        persona="June"
        speed="body"
        msPerChar={14}
        showBoundingBox
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={180}
        placeholder={
          <div className="space-y-3.5">
            {bioParagraphs.map((paragraph, index) => (
              <p key={index}>{renderInteractiveBioParagraph(paragraph, false)}</p>
            ))}
          </div>
        }
        className="text-sm sm:text-[15px] leading-relaxed text-zinc-300"
      >
        <div className="space-y-3.5">
          {bioParagraphs.map((paragraph, index) => (
            <p key={index}>{renderInteractiveBioParagraph(paragraph, true)}</p>
          ))}
        </div>
      </CursorTypewriter>
    </section>
  );
}
