"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { emitMotionEvent } from "@/lib/motionEvents";
import { SectionDivider } from "@/components/layout/SectionDivider";
import { Footer } from "@/components/layout/Footer";
import { useIntro } from "@/components/motion/IntroContext";
import { CursorTypewriter } from "@/components/motion/CursorTypewriter";
import { WireframeBoxReveal } from "@/components/motion/WireframeBoxReveal";
import { FigmaCursor } from "@/components/motion/FigmaCursor";
import { ProjectsShowcase } from "./ProjectsShowcase";

const PROJECTS_SUBTITLE =
  "Shipped engineering builds spanning full-stack web apps, multi-tenant backends, and applied AI workflows.";

function ProjectsFallback() {
  return (
    <div className="space-y-5">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-64 rounded-xl border border-white/[0.08] bg-[#101014] animate-pulse"
        />
      ))}
    </div>
  );
}

export function ProjectsClient() {
  const { hydrated, reducedMotion, isMobile, hasEnteredSite } = useIntro();

  const [skippedAll, setSkippedAll] = useState(false);
  const [headerCompleted, setHeaderCompleted] = useState(false);
  const [entranceVisible, setEntranceVisible] = useState(false);

  const skipHeader = hydrated && (reducedMotion || skippedAll);
  const headerActive =
    hydrated && hasEnteredSite && !reducedMotion && !skippedAll;
  const initialSequencePlaying =
    hydrated &&
    hasEnteredSite &&
    !reducedMotion &&
    !skippedAll &&
    !headerCompleted;

  const forceSkipAll = useCallback(() => {
    setSkippedAll(true);
    setHeaderCompleted(true);
    setEntranceVisible(false);
  }, []);

  // Orchestrate 0.0s -> 0.25s entrance cursors and header completion (~2.25s) once user has entered
  useEffect(() => {
    if (!hydrated || !hasEnteredSite || reducedMotion || skippedAll) return;

    const factor = isMobile ? 0.82 : 1;
    const raf = requestAnimationFrame(() => setEntranceVisible(true));

    const entranceTimer = setTimeout(() => {
      setEntranceVisible(false);
    }, Math.round(250 * factor));

    const headerDoneTimer = setTimeout(() => {
      setHeaderCompleted(true);
    }, Math.round(2250 * factor));

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(entranceTimer);
      clearTimeout(headerDoneTimer);
    };
  }, [hydrated, hasEnteredSite, reducedMotion, skippedAll, isMobile]);

  // Global click / Escape instant skip while initial Projects intro builds
  useEffect(() => {
    if (!initialSequencePlaying) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        forceSkipAll();
      }
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        (target.closest("[data-sound-toggle]") ||
          target.closest("[data-hit-assistant]") ||
          target.closest("[data-project-card]") ||
          target.closest("a, button"))
      ) {
        return;
      }
      forceSkipAll();
    };

    const armTimer = setTimeout(() => {
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("click", handleClick);
    }, 150);

    return () => {
      clearTimeout(armTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleClick);
    };
  }, [initialSequencePlaying, forceSkipAll]);

  return (
    <>
      <header className="relative px-4 sm:px-6 pt-6 pb-7">
        {/* 0.0s -> 0.25s: Kai, June & Mira glide in */}
        <AnimatePresence>
          {!skipHeader && entranceVisible ? (
            <motion.div
              key="projects-entrance-cursors"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.04 } }}
              transition={{ duration: 0.14 }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
            >
              <motion.div
                initial={{ x: -24, y: 12, opacity: 0 }}
                animate={{ x: 24, y: 22, opacity: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-0"
              >
                <FigmaCursor persona="Kai" />
              </motion.div>
              <motion.div
                initial={{ x: -30, y: 74, opacity: 0 }}
                animate={{ x: 28, y: 70, opacity: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-0"
              >
                <FigmaCursor persona="Mira" />
              </motion.div>
              <motion.div
                initial={{ x: -28, y: 126, opacity: 0 }}
                animate={{ x: 34, y: 118, opacity: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-0"
              >
                <FigmaCursor persona="June" />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Kai drags BACK TO HOME wireframe box */}
        <WireframeBoxReveal
          persona="Kai"
          label="projects-back-home"
          active={headerActive}
          skipImmediately={skipHeader}
          isMobile={isMobile}
          delayMs={180}
          durationMs={440}
          className="inline-block"
        >
          <Link
            href="/"
            onMouseEnter={() =>
              emitMotionEvent("hover-tick", { label: "projects-back-home" })
            }
            onClick={() =>
              emitMotionEvent("nav-switch", { label: "projects-back-home" })
            }
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-amber-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BACK TO HOME</span>
          </Link>
        </WireframeBoxReveal>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            {/* Mira types PROJECTS heading at 55ms/char */}
            <CursorTypewriter
              as="h1"
              text="PROJECTS"
              persona="Mira"
              speed="heading"
              msPerChar={55}
              active={headerActive}
              skipImmediately={skipHeader}
              isMobile={isMobile}
              delayMs={180}
              className="font-mono text-2xl sm:text-3xl font-semibold tracking-[0.06em] uppercase text-[#F4F4F5]"
            />

            {/* June types 1-line subtitle (16ms/char) inside faint Figma text-box outline */}
            <CursorTypewriter
              as="p"
              text={PROJECTS_SUBTITLE}
              persona="June"
              speed="body"
              msPerChar={16}
              showBoundingBox
              active={headerActive}
              skipImmediately={skipHeader}
              isMobile={isMobile}
              delayMs={460}
              className="mt-2 text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed"
            />
          </div>

          <span
            className={`font-mono text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 rounded border border-white/10 bg-[#101014] text-[#63636E] transition-opacity duration-200 ${
              skipHeader || headerCompleted ? "opacity-100" : "opacity-0"
            }`}
          >
            03 ARCHIVED BUILDS
          </span>
        </div>
      </header>

      <SectionDivider />

      <section className="px-4 sm:px-6 py-7 sm:py-8">
        <Suspense fallback={<ProjectsFallback />}>
          <ProjectsShowcase
            headerCompleted={skipHeader || headerCompleted}
            skippedAll={skippedAll}
            onForceSkipAll={forceSkipAll}
          />
        </Suspense>
      </section>

      <Footer />

      {initialSequencePlaying ? (
        <div className="fixed bottom-4 right-4 z-50 pointer-events-none">
          <button
            type="button"
            onClick={forceSkipAll}
            className="pointer-events-auto font-mono text-[10px] uppercase tracking-[0.14em] px-3 py-1.5 rounded-full border border-white/15 bg-[#0B0B0E]/90 backdrop-blur-md text-[#A1A1AA] hover:text-amber-300 hover:border-amber-500/45 shadow-lg transition-colors cursor-pointer"
          >
            CLICK ANYWHERE OR ESC TO SKIP
          </button>
        </div>
      ) : null}
    </>
  );
}
