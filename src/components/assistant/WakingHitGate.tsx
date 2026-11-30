"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useIntro } from "@/components/motion/IntroContext";
import { useSound } from "@/components/sound/SoundProvider";
import { HitEyes, type HitMood } from "./HitEyes";

type GateStage = "idle" | "flashing" | "shrinking" | "reduced-fade";

const WAKE_DURATION_MS = 1350;

export function WakingHitGate() {
  const { hydrated, reducedMotion, hasEnteredSite, enterSite } = useIntro();
  const { unlockAndEnableFromGate } = useSound();

  const [pct, setPct] = useState(0);
  const [stage, setStage] = useState<GateStage>("idle");
  const [viewport, setViewport] = useState<{ w: number; h: number } | null>(
    null
  );

  const triggeredRef = useRef(false);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Smooth 0% -> 100% progress animation over ~1.35s via requestAnimationFrame
  useEffect(() => {
    if (!hydrated || hasEnteredSite || triggeredRef.current) return;

    if (reducedMotion) {
      const raf = requestAnimationFrame(() => setPct(100));
      return () => cancelAnimationFrame(raf);
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      if (triggeredRef.current) return;
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / WAKE_DURATION_MS);
      const eased = 1 - Math.pow(1 - linear, 2.2);
      const nextPct = linear >= 1 ? 100 : Math.min(99, Math.round(eased * 100));
      setPct(nextPct);
      if (linear < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [hydrated, hasEnteredSite, reducedMotion]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  const triggerWakeAndEnter = useCallback(() => {
    if (triggeredRef.current || hasEnteredSite) return;
    triggeredRef.current = true;

    // Synchronously unlock Web Audio on the exact user-gesture stack
    unlockAndEnableFromGate();

    if (reducedMotion) {
      setStage("reduced-fade");
      doneTimerRef.current = setTimeout(() => {
        enterSite();
      }, 180);
      return;
    }

    const w = typeof window !== "undefined" ? window.innerWidth : 1440;
    const h = typeof window !== "undefined" ? window.innerHeight : 900;
    setViewport({ w, h });
    setStage("flashing");

    flashTimerRef.current = setTimeout(() => {
      setStage("shrinking");
    }, 100);

    doneTimerRef.current = setTimeout(() => {
      enterSite();
    }, 460);
  }, [enterSite, hasEnteredSite, reducedMotion, unlockAndEnableFromGate]);

  // Allow Enter / Space anywhere on gate to wake & enter cleanly
  useEffect(() => {
    if (hasEnteredSite) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        triggerWakeAndEnter();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasEnteredSite, triggerWakeAndEnter]);

  if (hasEnteredSite) {
    return null;
  }

  const isReady = pct >= 100;
  const isAnimatingExit = stage !== "idle";

  const gazeOffset =
    isAnimatingExit || isReady
      ? null
      : pct < 32
        ? { x: -4.2, y: -0.5 }
        : pct < 68
          ? { x: 4.2, y: -0.5 }
          : { x: 0, y: 4.5 };

  const eyeMood: HitMood =
    stage === "flashing" || stage === "shrinking"
      ? "happy"
      : isReady
        ? "curious"
        : "idle";

  const boxAnimate =
    stage === "shrinking"
      ? {
          top: 14,
          width: 196,
          height: 40,
          borderRadius: 20,
          backgroundColor: "rgba(12, 12, 16, 0.92)",
          borderColor: "rgba(255, 255, 255, 0.12)",
        }
      : stage === "flashing" && viewport
        ? {
            top: 0,
            width: viewport.w,
            height: viewport.h,
            borderRadius: 0,
            backgroundColor: "rgba(8, 8, 10, 1)",
            borderColor: "rgba(255, 255, 255, 0)",
          }
        : undefined;

  return (
    <motion.div
      data-waking-hit-gate="true"
      data-waking-stage={stage}
      data-waking-ready={isReady ? "true" : "false"}
      onClick={triggerWakeAndEnter}
      style={{ left: "50%", x: "-50%" }}
      initial={false}
      animate={
        stage === "reduced-fade"
          ? { opacity: 0 }
          : boxAnimate
            ? { ...boxAnimate, opacity: 1 }
            : { opacity: 1 }
      }
      transition={
        stage === "reduced-fade"
          ? { duration: 0.18, ease: "easeOut" }
          : stage === "shrinking"
            ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.1 }
      }
      className={`fixed z-[100] flex flex-col items-center justify-center select-none overflow-hidden cursor-pointer ${
        stage === "idle"
          ? "top-0 w-screen h-[100dvh] bg-[#08080A] border border-transparent"
          : stage === "reduced-fade"
            ? "top-0 w-screen h-[100dvh] bg-[#08080A]"
            : "border shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl"
      }`}
    >
      {/* Centered Enlarged Hit Capsule */}
      <motion.button
        type="button"
        aria-label="Hit the Hit to wake and enter"
        data-waking-hit-capsule="true"
        whileHover={!isAnimatingExit ? { scale: 1.06 } : undefined}
        whileTap={!isAnimatingExit ? { scale: 0.92 } : undefined}
        animate={
          stage === "shrinking"
            ? { scale: 0.55, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={
          stage === "shrinking"
            ? { duration: 0.18, ease: "easeOut" }
            : { type: "spring", stiffness: 420, damping: 26 }
        }
        onClick={(e) => {
          e.stopPropagation();
          triggerWakeAndEnter();
        }}
        className={`relative w-[116px] h-[60px] rounded-full bg-[#16161B] border shadow-[0_12px_40px_rgba(0,0,0,0.75)] flex items-center justify-center cursor-pointer transition-[box-shadow,border-color] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 ${
          isReady && stage === "idle"
            ? "border-amber-500/45 ring-1 ring-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.18)]"
            : "border-white/12"
        }`}
      >
        {isReady && stage === "idle" && !reducedMotion ? (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.09, 1], opacity: [0.45, 0.08, 0.45] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -inset-1 rounded-full border border-amber-500/40"
          />
        ) : null}

        <HitEyes mood={eyeMood} size="lg" gazeOffset={gazeOffset} />
      </motion.button>

      {/* Thin Amber Progress Bar + Crossfading Prompt Copy */}
      <div
        className={`flex flex-col items-center transition-opacity duration-150 ${
          isAnimatingExit ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="Waking Hit progress"
          className="mt-7 w-[190px] h-[2px] bg-white/10 rounded-full overflow-hidden"
        >
          <div
            className="h-full bg-[#F59E0B] rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-3.5 min-h-[40px] flex flex-col items-center justify-start text-center">
          <AnimatePresence mode="wait">
            {isReady ? (
              <motion.div
                key="gate-ready"
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.16 }}
              >
                <p className="text-sm font-mono font-medium text-amber-400 tracking-wide">
                  Hit the Hit
                </p>
                <p className="text-[11px] font-mono text-zinc-500 mt-1">
                  click to wake &amp; enter
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="gate-waking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.14 }}
              >
                <p className="text-xs font-mono text-zinc-300 tracking-wide">
                  Waking Hit {pct}%
                </p>
                <p className="text-[11px] font-mono text-zinc-500 mt-1.5">
                  Hit the Hit to enter
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
