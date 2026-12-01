"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Compass, FileText, Mail } from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";
import { WireframeBoxReveal } from "@/components/motion/WireframeBoxReveal";
import { CursorTypewriter } from "@/components/motion/CursorTypewriter";
import { FigmaCursor } from "@/components/motion/FigmaCursor";
import { useIntro } from "@/components/motion/IntroContext";
import {
  WarriorBuddy,
  type BoxBounceKind,
} from "@/components/hero/WarriorBuddy";
import { HeroBanner } from "@/components/hero/HeroBanner";
import type { WarriorId } from "@/components/hero/WarriorSprites";

interface HeroSectionProps {
  hasAvatar: boolean;
  active: boolean;
  skipImmediately: boolean;
  isMobile: boolean;
  onHeroComplete: () => void;
}

const HERO_TAGLINE = "Building full-stack web apps and real-world AI tools.";

const HOVER_IDENTITIES = [
  {
    text: "// a Software Developer.",
    className: "font-mono font-medium text-amber-400 tracking-tight",
  },
  {
    text: "✦ a Backend Architect.",
    className: "font-serif italic font-normal text-sky-400 tracking-normal",
  },
  {
    text: "</ a Problem Solver ",
    className: "font-mono font-bold text-emerald-400 tracking-tight",
  },
  {
    text: "◈ a Gamer.",
    className: "font-mono font-semibold uppercase tracking-wider text-rose-400",
  },
  {
    text: "✎ a Sketch Artist.",
    className: "font-serif italic font-medium text-violet-400 tracking-wide",
  },
] as const;

interface WarriorFigmaFrameProps {
  activeWarrior: WarriorId;
  onWarriorChange: (next: WarriorId) => void;
  skipImmediately: boolean;
  reducedMotion: boolean;
}

function WarriorFigmaFrame({
  activeWarrior,
  onWarriorChange,
  skipImmediately,
  reducedMotion,
}: WarriorFigmaFrameProps) {
  const frameRef = useRef<HTMLSpanElement>(null);
  const recoilTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [recoilY, setRecoilY] = useState(0);
  // Snapshot initial skip state on mount so hero completion never replays spawn drop
  const [animateSpawnDrop] = useState(() => !skipImmediately);

  useEffect(() => {
    const node = frameRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width <= 0 || height <= 0) return;
      setDimensions((prev) =>
        prev && prev.width === width && prev.height === height
          ? prev
          : { width, height }
      );
    };

    const raf = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recoilTimerRef.current) {
        clearTimeout(recoilTimerRef.current);
      }
    };
  }, []);

  const handleBoxBounce = useCallback(
    (kind: BoxBounceKind) => {
      if (reducedMotion) return;
      if (recoilTimerRef.current) clearTimeout(recoilTimerRef.current);
      setRecoilY(kind === "shotgun" ? 1.5 : 2);
      recoilTimerRef.current = setTimeout(() => {
        setRecoilY(0);
      }, 125);
    },
    [reducedMotion]
  );

  const isBerserker = activeWarrior === "berserker";
  const borderAccent = isBerserker
    ? "border-red-500/70"
    : "border-amber-500/70";
  const handleAccent = isBerserker ? "border-red-500" : "border-amber-500";
  const pillAccent = isBerserker
    ? "bg-red-600 text-zinc-50"
    : "bg-amber-500 text-zinc-950";

  return (
    <motion.span
      ref={frameRef}
      data-figma-selection="true"
      animate={{ y: recoilY }}
      transition={{ type: "spring", stiffness: 620, damping: 24 }}
      className={`relative inline-block mb-3.5 sm:mb-4 border transition-colors duration-300 ${borderAccent}`}
    >
      {/* 4 corner 4x4 resize handles */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[2.5px] -left-[2.5px] w-1 h-1 bg-zinc-100 border transition-colors duration-300 ${handleAccent}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[2.5px] -right-[2.5px] w-1 h-1 bg-zinc-100 border transition-colors duration-300 ${handleAccent}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[2.5px] -left-[2.5px] w-1 h-1 bg-zinc-100 border transition-colors duration-300 ${handleAccent}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[2.5px] -right-[2.5px] w-1 h-1 bg-zinc-100 border transition-colors duration-300 ${handleAccent}`}
      />

      {/* Perched 2-Character 16-bit Pixel Roster + Swap Hint */}
      <WarriorBuddy
        activeWarrior={activeWarrior}
        onWarriorChange={onWarriorChange}
        onBoxBounce={handleBoxBounce}
        animateSpawnDrop={animateSpawnDrop}
        reducedMotion={reducedMotion}
      />

      {/* Highlighted primary copy */}
      <span className="relative z-10 inline-block text-zinc-100 px-1 sm:px-2 py-0.5 whitespace-nowrap">
        web apps and
      </span>

      {/* Centered bottom W x H monospace dimension pill */}
      {dimensions ? (
        <span
          aria-hidden="true"
          data-figma-dimensions="true"
          className={`pointer-events-none select-none absolute -bottom-[17px] left-1/2 -translate-x-1/2 font-mono text-[9px] font-semibold tracking-tight leading-none px-1.5 py-[3px] rounded shadow-sm whitespace-nowrap transition-colors duration-300 ${pillAccent}`}
        >
          {dimensions.width} × {dimensions.height}
        </span>
      ) : null}
    </motion.span>
  );
}

export function HeroSection({
  hasAvatar,
  active,
  skipImmediately,
  isMobile,
  onHeroComplete,
}: HeroSectionProps) {
  const { profile } = PORTFOLIO;
  const { reducedMotion } = useIntro();

  const [copied, setCopied] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activeWarrior, setActiveWarrior] = useState<WarriorId>("berserker");
  const [introDone, setIntroDone] = useState(skipImmediately);
  const [isNameHovered, setIsNameHovered] = useState(false);
  const [hoverIndex, setHoverIndex] = useState(-1);
  const [stageFlags, setStageFlags] = useState({
    entranceVisible: false,
    badgeVisible: skipImmediately,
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

  // Orchestrate 0.0s -> 0.35s edge fly-in, 1.05s tagline typing, 1.65s badge, and ~2.85s hero completion
  useEffect(() => {
    if (skipImmediately) {
      const raf = requestAnimationFrame(() => {
        setIntroDone(true);
        setStageFlags({
          entranceVisible: false,
          badgeVisible: true,
          emailVisible: true,
        });
      });
      return () => cancelAnimationFrame(raf);
    }

    if (!active || completedRef.current) return;

    const factor = isMobile ? 0.82 : 1;
    const entranceOnRaf = requestAnimationFrame(() =>
      setStageFlags({
        entranceVisible: true,
        badgeVisible: false,
        emailVisible: false,
      })
    );

    const entranceEndTimer = setTimeout(() => {
      setStageFlags((prev) => ({ ...prev, entranceVisible: false }));
    }, Math.round(330 * factor));

    const badgeTimer = setTimeout(() => {
      setStageFlags((prev) => ({ ...prev, badgeVisible: true }));
    }, Math.round(1650 * factor));

    const emailTimer = setTimeout(() => {
      setStageFlags((prev) => ({ ...prev, emailVisible: true }));
    }, Math.round(2550 * factor));

    const doneTimer = setTimeout(() => {
      completedRef.current = true;
      setIntroDone(true);
      onHeroComplete();
    }, Math.round(2850 * factor));

    return () => {
      cancelAnimationFrame(entranceOnRaf);
      clearTimeout(entranceEndTimer);
      clearTimeout(badgeTimer);
      clearTimeout(emailTimer);
      clearTimeout(doneTimer);
    };
  }, [active, skipImmediately, isMobile, onHeroComplete]);

  const handleNameMouseEnter = () => {
    if (!showInteractiveName) return;
    emitMotionEvent("name-morph", { label: "hero-identity-morph" });
    setHoverIndex((prev) => (prev + 1) % HOVER_IDENTITIES.length);
    setIsNameHovered(true);
  };

  const handleNameMouseLeave = () => {
    if (!showInteractiveName || !isNameHovered) return;
    emitMotionEvent("name-return", { label: "hero-identity-return" });
    setIsNameHovered(false);
  };

  const handleWarriorChange = useCallback((next: WarriorId) => {
    setActiveWarrior(next);
    emitMotionEvent("warrior-changed", { label: next });
  }, []);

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
  const showBadge = skipImmediately || stageFlags.badgeVisible;
  const showEmailMeta = skipImmediately || stageFlags.emailVisible;
  const showInteractiveName = skipImmediately || introDone;

  const activeHoverIdentity =
    hoverIndex >= 0 ? HOVER_IDENTITIES[hoverIndex] : HOVER_IDENTITIES[0];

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
            <motion.div
              initial={{ x: -24, y: -14, opacity: 0 }}
              animate={{ x: 22, y: 26, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0"
            >
              <FigmaCursor persona="Kai" />
            </motion.div>

            <motion.div
              initial={{ x: -34, y: 175, opacity: 0 }}
              animate={{ x: 38, y: 192, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0"
            >
              <FigmaCursor persona="June" />
            </motion.div>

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

      {/* 0.35s: Kai drags the Dual-Character Interactive Banner box (700ms) */}
      <WireframeBoxReveal
        persona="Kai"
        label="hero-banner"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={350}
        durationMs={700}
      >
        <HeroBanner
          activeWarrior={activeWarrior}
          reducedMotion={reducedMotion}
        />
      </WireframeBoxReveal>

      {/* 0.35s: June drags the Overlapping Circular Avatar (620ms) */}
      <WireframeBoxReveal
        persona="June"
        label="hero-avatar"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={350}
        durationMs={620}
        className="-mt-10 relative z-20 inline-block max-w-full"
      >
        <div className="ml-5 w-[72px] h-[72px] rounded-full border border-white/[0.16] ring-4 ring-[#08080A] bg-[#101014] overflow-hidden shadow-xl flex items-center justify-center relative">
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
              <span className="font-mono text-sm font-semibold tracking-[0.14em] text-[#F4F4F5]">
                MKS
              </span>
            </div>
          )}
        </div>
      </WireframeBoxReveal>

      {/* Editorial Hero Hierarchy */}
      <div className="mt-5">
        {/* 1. Name: Strict Hover-Only Identity Morph */}
        {!showInteractiveName ? (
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
            className="font-sans font-semibold text-2xl sm:text-[32px] tracking-tight leading-[1.3] text-zinc-100 min-h-[1.3em]"
          />
        ) : (
          <h1 className="text-2xl sm:text-[32px] tracking-tight leading-[1.3] min-h-[1.3em]">
            <span
              data-hero-identity="true"
              onMouseEnter={handleNameMouseEnter}
              onMouseLeave={handleNameMouseLeave}
              className="inline-flex items-center min-h-[1.3em] min-w-[302px] sm:min-w-[445px] max-w-full select-none cursor-default"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isNameHovered ? (
                  <motion.span
                    key={`hover-${hoverIndex}`}
                    initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className={`inline-block text-[21px] sm:text-[30px] ${activeHoverIdentity.className}`}
                  >
                    {activeHoverIdentity.text}
                  </motion.span>
                ) : (
                  <motion.span
                    key="resting-name"
                    initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block font-sans font-semibold text-zinc-100"
                  >
                    {`${profile.name}.`}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </h1>
        )}

        {/* 2. Two-Line Bold Tagline + Interactive Figma Selection Box + 2-Character Roster */}
        <div className="mt-2 sm:mt-2.5">
          <CursorTypewriter
            as="div"
            text={HERO_TAGLINE}
            persona="June"
            speed="body"
            msPerChar={16}
            active={active}
            skipImmediately={skipImmediately}
            isMobile={isMobile}
            delayMs={1050}
            placeholder={
              <span className="block">
                Building full-stack{" "}
                <span className="inline-block px-1 sm:px-2 py-0.5 mb-3.5 sm:mb-4 border border-transparent whitespace-nowrap">
                  web apps and
                </span>
                <span className="block mt-1 text-zinc-400">
                  real-world AI tools.
                </span>
              </span>
            }
            className="text-[21px] sm:text-[32px] font-semibold tracking-tight leading-[1.3] text-zinc-400"
          >
            <div>
              Building full-stack{" "}
              <WarriorFigmaFrame
                activeWarrior={activeWarrior}
                onWarriorChange={handleWarriorChange}
                skipImmediately={skipImmediately}
                reducedMotion={reducedMotion}
              />
              <span className="block mt-1 text-zinc-400">
                real-world AI tools.
              </span>
            </div>
          </CursorTypewriter>
        </div>

        {/* 3. Location & Availability Badge (Below Line 2) */}
        <div
          className={`mt-5 ${
            skipImmediately
              ? "opacity-100"
              : `transition-all duration-300 ${
                  showBadge
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-1 pointer-events-none"
                }`
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#101014] px-3 py-1">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            <span className="font-mono text-[11px] tracking-wide text-[#A1A1AA]">
              {profile.availabilityBadge}
            </span>
          </div>
        </div>

        {/* 1.75s -> 2.61s: Kai, Mira & June drag MESSAGE ME, RESUME, and TAKE TOUR buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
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
