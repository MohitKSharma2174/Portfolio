"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Compass, FileText, Mail } from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";
import { WireframeBoxReveal } from "@/components/motion/WireframeBoxReveal";
import { CursorTypewriter } from "@/components/motion/CursorTypewriter";
import { FigmaCursor } from "@/components/motion/FigmaCursor";

interface HeroSectionProps {
  hasAvatar: boolean;
  active: boolean;
  skipImmediately: boolean;
  isMobile: boolean;
  onHeroComplete: () => void;
}

const HERO_TAGLINE = "Building full-stack web apps and real-world AI tools.";

const ASCII_MATRIX_LINES = [
  "0x00  · : + * · · : + · · * : · + · · : * + · · : + · 01",
  "0x08  : + · · # · + : · · + · * · : + · · # · + : · · 02",
  "0x10  · · * + : · · : + * · · : + · · * + : · · : + * 03",
  "0x18  + : · # · + : · · * · + : · # · + : · · * · + : 04",
  "0x20  · + * : · · : + · · # * · + : · · + * · · : + · 05",
  "0x28  : · + · * : + · · # · + : · * · : + · · # · + : 06",
];

export function HeroSection({
  hasAvatar,
  active,
  skipImmediately,
  isMobile,
  onHeroComplete,
}: HeroSectionProps) {
  const { profile } = PORTFOLIO;
  const [copied, setCopied] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [stageFlags, setStageFlags] = useState({
    entranceVisible: false,
    emailVisible: skipImmediately,
  });
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  // Orchestrate 0.0s -> 0.35s edge fly-in, 1.05s tagline typing, and ~2.85s hero completion
  useEffect(() => {
    if (skipImmediately) {
      const raf = requestAnimationFrame(() =>
        setStageFlags({
          entranceVisible: false,
          emailVisible: true,
        })
      );
      return () => cancelAnimationFrame(raf);
    }

    if (!active || completedRef.current) return;

    const factor = isMobile ? 0.82 : 1;
    const entranceOnRaf = requestAnimationFrame(() =>
      setStageFlags({
        entranceVisible: true,
        emailVisible: false,
      })
    );

    const entranceEndTimer = setTimeout(() => {
      setStageFlags((prev) => ({ ...prev, entranceVisible: false }));
    }, Math.round(330 * factor));

    const emailTimer = setTimeout(() => {
      setStageFlags((prev) => ({ ...prev, emailVisible: true }));
    }, Math.round(2550 * factor));

    const doneTimer = setTimeout(() => {
      completedRef.current = true;
      onHeroComplete();
    }, Math.round(2850 * factor));

    return () => {
      cancelAnimationFrame(entranceOnRaf);
      clearTimeout(entranceEndTimer);
      clearTimeout(emailTimer);
      clearTimeout(doneTimer);
    };
  }, [active, skipImmediately, isMobile, onHeroComplete]);

  const handleCopyEmail = async () => {
    emitMotionEvent("nav-switch", { label: "message-me" });
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(profile.email);
        emitMotionEvent("email-copied", { label: "hero-message-me" });
        setCopied(true);
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        resetTimerRef.current = setTimeout(() => setCopied(false), 2200);
        return;
      }
      window.location.assign(`mailto:${profile.email}`);
    } catch {
      window.location.assign(`mailto:${profile.email}`);
    }
  };

  const showImageAvatar = hasAvatar && !avatarError;
  const showEmailMeta = skipImmediately || stageFlags.emailVisible;

  return (
    <section
      id="section-hero"
      data-intro-target="hero"
      className="relative px-4 sm:px-6 pt-4 pb-8 sm:pb-10"
    >
      {/* 0.0s -> 0.35s: Kai, June & Mira smoothly fly in from outer margins */}
      <AnimatePresence>
        {!skipImmediately && stageFlags.entranceVisible ? (
          <motion.div
            key="hero-entrance-cursors"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.04 } }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
          >
            {/* Kai enters from top-left */}
            <motion.div
              initial={{ x: -24, y: -14, opacity: 0 }}
              animate={{ x: 22, y: 26, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0"
            >
              <FigmaCursor persona="Kai" />
            </motion.div>

            {/* June enters from left middle */}
            <motion.div
              initial={{ x: -34, y: 175, opacity: 0 }}
              animate={{ x: 38, y: 192, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0"
            >
              <FigmaCursor persona="June" />
            </motion.div>

            {/* Mira enters from lower left */}
            <motion.div
              initial={{ x: -28, y: 280, opacity: 0 }}
              animate={{ x: 24, y: 265, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0"
            >
              <FigmaCursor persona="Mira" />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* 0.35s: Kai drags the ASCII Banner box (700ms) */}
      <WireframeBoxReveal
        persona="Kai"
        label="hero-banner"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={350}
        durationMs={700}
      >
        <div className="relative h-44 sm:h-52 rounded-xl overflow-hidden border border-white/[0.08] bg-[#0B0D11]">
          <div
            aria-hidden="true"
            className="absolute inset-0 blueprint-dot-grid opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_22%_30%,rgba(20,184,166,0.14),transparent_58%),radial-gradient(ellipse_at_80%_75%,rgba(96,165,250,0.12),transparent_55%)]"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col justify-center px-5 sm:px-7 select-none pointer-events-none overflow-hidden"
          >
            <div className="space-y-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-white/[0.11] whitespace-nowrap">
              {ASCII_MATRIX_LINES.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          </div>

          <div className="relative z-10 h-full flex flex-col justify-between p-3.5 sm:p-4 pointer-events-none">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#63636E]">
              <span>SYS // PORTFOLIO.V1</span>
              <span className="hidden sm:inline">26.9124° N, 75.7873° E</span>
            </div>
            <div className="flex items-center justify-end font-mono text-[10px] tracking-[0.16em] text-[#63636E]">
              <span>BUILD · CSE &apos;27</span>
            </div>
          </div>
        </div>
      </WireframeBoxReveal>

      {/* 0.35s: June drags the Overlapping Avatar + Location/Status Pill (620ms) */}
      <WireframeBoxReveal
        persona="June"
        label="hero-avatar-status"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={350}
        durationMs={620}
        className="-mt-10 relative z-10 inline-block max-w-full"
      >
        <div>
          <div className="ml-5 w-[72px] h-[72px] rounded-xl border-2 border-[#08080A] ring-1 ring-white/[0.14] bg-[#101014] overflow-hidden shadow-xl flex items-center justify-center relative">
            {showImageAvatar ? (
              <Image
                src={profile.avatarPath}
                alt={profile.name}
                fill
                sizes="72px"
                priority
                className="object-cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <div
                aria-label="Mohit Kumar Sharma monogram"
                className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#16171E] to-[#0B0B0F]"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 left-1.5 w-1.5 h-1.5 border-t border-l border-amber-400/50"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 border-b border-r border-blue-400/40"
                />
                <span className="font-mono text-sm font-semibold tracking-[0.14em] text-[#F4F4F5]">
                  MKS
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#101014] px-3 py-1">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            <span className="font-mono text-[11px] tracking-wide text-[#A1A1AA]">
              {profile.availabilityBadge}
            </span>
          </div>
        </div>
      </WireframeBoxReveal>

      {/* 0.35s: Mira types Mohit Kumar Sharma. (55ms/char) */}
      <div className="mt-3">
        <CursorTypewriter
          as="h1"
          text={`${profile.name}.`}
          persona="Mira"
          speed="heading"
          msPerChar={55}
          active={active}
          skipImmediately={skipImmediately}
          isMobile={isMobile}
          delayMs={350}
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5]"
        />

        {/* 1.05s: June smoothly types crisp 1-line tagline */}
        <CursorTypewriter
          as="p"
          text={HERO_TAGLINE}
          persona="June"
          speed="body"
          msPerChar={16}
          active={active}
          skipImmediately={skipImmediately}
          isMobile={isMobile}
          delayMs={1050}
          className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#A1A1AA]"
        />

        {/* 1.75s -> 2.61s: Kai, Mira & June drag MESSAGE ME, RESUME, and TAKE TOUR buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <WireframeBoxReveal
            persona="Kai"
            label="cta-message"
            active={active}
            skipImmediately={skipImmediately}
            isMobile={isMobile}
            delayMs={1750}
            durationMs={460}
          >
            <button
              type="button"
              onMouseEnter={() =>
                emitMotionEvent("hover-tick", { label: "hero-message-me" })
              }
              onClick={handleCopyEmail}
              title={`Copy ${profile.email}`}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] px-4 py-2.5 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 hover:border-amber-400/70 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>COPIED!</span>
                </>
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>MESSAGE ME</span>
                </>
              )}
            </button>
          </WireframeBoxReveal>

          <WireframeBoxReveal
            persona="Mira"
            label="cta-resume"
            active={active}
            skipImmediately={skipImmediately}
            isMobile={isMobile}
            delayMs={1900}
            durationMs={460}
          >
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() =>
                emitMotionEvent("hover-tick", { label: "hero-resume" })
              }
              onClick={() => emitMotionEvent("nav-switch", { label: "resume" })}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] px-4 py-2.5 rounded-lg border border-blue-400/30 bg-blue-400/[0.08] text-blue-300 hover:bg-blue-400/15 hover:border-blue-400/50 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>RESUME</span>
            </a>
          </WireframeBoxReveal>

          <WireframeBoxReveal
            persona="June"
            label="cta-tour"
            active={active}
            skipImmediately={skipImmediately}
            isMobile={isMobile}
            delayMs={2150}
            durationMs={460}
          >
            <button
              type="button"
              data-tour-trigger="true"
              onMouseEnter={() =>
                emitMotionEvent("hover-tick", { label: "hero-take-tour" })
              }
              onClick={() =>
                emitMotionEvent("start-tour", { label: "hero-take-tour" })
              }
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] px-4 py-2.5 rounded-lg border border-white/15 bg-[#101014] text-[#A1A1AA] hover:text-amber-300 hover:border-amber-500/45 transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>TAKE TOUR</span>
            </button>
          </WireframeBoxReveal>

          <a
            href={`mailto:${profile.email}`}
            onMouseEnter={() =>
              emitMotionEvent("hover-tick", { label: "hero-email-meta" })
            }
            className={`font-mono text-[11px] text-[#63636E] hover:text-[#A1A1AA] ml-auto hidden sm:inline ${
              skipImmediately
                ? "opacity-100 transition-colors"
                : `transition-all duration-300 ${
                    showEmailMeta ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`
            }`}
          >
            {profile.email}
          </a>
        </div>
      </div>
    </section>
  );
}
