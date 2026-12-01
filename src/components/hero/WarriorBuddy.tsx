"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { emitMotionEvent, subscribeMotionEvent } from "@/lib/motionEvents";
import {
  WARRIOR_META,
  WarriorSprite,
  type WarriorId,
  type WarriorStance,
} from "./WarriorSprites";

export type BoxBounceKind = "cleave" | "shotgun" | "land";

interface WarriorBuddyProps {
  activeWarrior: WarriorId;
  onWarriorChange: (next: WarriorId) => void;
  onBoxBounce: (kind: BoxBounceKind) => void;
  animateSpawnDrop: boolean;
  reducedMotion: boolean;
}

interface TransitionState {
  from: WarriorId;
  to: WarriorId;
  phase: "exit" | "enter";
}

type AttackKind = "cleave" | "revolver" | "shotgun";

interface AttackFx {
  id: number;
  kind: AttackKind;
}

const CLEAVE_SPARKS = [
  { x: "14%", y: "26%", dx: -14, dy: -10, color: "#EF4444" },
  { x: "28%", y: "40%", dx: 10, dy: -15, color: "#FEF3C7" },
  { x: "44%", y: "52%", dx: -10, dy: 14, color: "#DC2626" },
  { x: "58%", y: "58%", dx: 12, dy: -12, color: "#F59E0B" },
  { x: "72%", y: "66%", dx: 16, dy: 10, color: "#EF4444" },
  { x: "84%", y: "74%", dx: 18, dy: -6, color: "#FBBF24" },
  { x: "90%", y: "60%", dx: 14, dy: 14, color: "#DC2626" },
] as const;

const SHOTGUN_SMOKE = [
  { dx: 18, dy: -8, size: 7, color: "#E4E4E7" },
  { dx: 34, dy: -14, size: 8, color: "#A1A1AA" },
  { dx: 48, dy: -4, size: 6, color: "#71717A" },
  { dx: 26, dy: 4, size: 6, color: "#D4D4D8" },
] as const;

const BERSERKER_EXIT_BURST = [
  { dx: -18, dy: -14, size: 6, color: "#DC2626" },
  { dx: 16, dy: -18, size: 6, color: "#EF4444" },
  { dx: -12, dy: -26, size: 5, color: "#F59E0B" },
  { dx: 20, dy: -6, size: 7, color: "#3F3F46" },
  { dx: -22, dy: -2, size: 6, color: "#7F1D1D" },
  { dx: 4, dy: -22, size: 6, color: "#52525B" },
] as const;

const GUNSLINGER_EXIT_CLOUD = [
  { dx: -16, dy: -6, size: 7, color: "#A1A1AA" },
  { dx: 16, dy: -8, size: 7, color: "#D4D4D8" },
  { dx: -10, dy: -18, size: 6, color: "#F59E0B" },
  { dx: 12, dy: -16, size: 5, color: "#FBBF24" },
  { dx: 0, dy: -12, size: 8, color: "#71717A" },
] as const;

export function WarriorBuddy({
  activeWarrior,
  onWarriorChange,
  onBoxBounce,
  animateSpawnDrop,
  reducedMotion,
}: WarriorBuddyProps) {
  const [clickCount, setClickCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [activeAttack, setActiveAttack] = useState<AttackKind | null>(null);
  const [shotFlashIdx, setShotFlashIdx] = useState(0);
  const [attackFx, setAttackFx] = useState<AttackFx | null>(null);
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const [idleFrame, setIdleFrame] = useState<0 | 1 | 2 | 3>(0);
  const [glintStep, setGlintStep] = useState(0);
  const [dripStep, setDripStep] = useState(0);
  const [smokePhase, setSmokePhase] = useState(0);
  const [isSleeping, setIsSleeping] = useState(false);

  const isTransitioningRef = useRef(false);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const attackCounterRef = useRef(0);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) clearTimeout(id);
    };
  }, []);

  // Spawn snap sound when dropping in right after Phase 2 tagline completes
  useEffect(() => {
    if (!animateSpawnDrop || reducedMotion) return;
    const id = setTimeout(() => {
      emitMotionEvent("box-snap", { label: "warrior-spawn" });
    }, 150);
    return () => clearTimeout(id);
  }, [animateSpawnDrop, reducedMotion]);

  // State 5: Sync Hit's sleep & wake signals
  useEffect(() => {
    return subscribeMotionEvent((type) => {
      if (type === "hit-sleep") {
        setIsSleeping(true);
      } else if (type === "hit-wake") {
        setIsSleeping(false);
      }
    });
  }, []);

  // State 1 & 2: 4-frame idle/hover animation cadence (Berserker cape whips faster on hover)
  useEffect(() => {
    if (reducedMotion) return;
    const cadenceMs =
      activeWarrior === "berserker" && isHovered ? 130 : 280;
    const interval = setInterval(() => {
      setIdleFrame((prev) => ((prev + 1) % 4) as 0 | 1 | 2 | 3);
    }, cadenceMs);
    return () => clearInterval(interval);
  }, [activeWarrior, isHovered, reducedMotion]);

  // Berserker idle metallic blade glint & crimson blood droplet every ~3.2s
  useEffect(() => {
    if (reducedMotion || activeWarrior !== "berserker") return;
    let stepTimers: Array<ReturnType<typeof setTimeout>> = [];

    const runAmbientCycle = () => {
      stepTimers.forEach(clearTimeout);
      const glintTimers = [1, 2, 3, 4, 0].map((step, idx) =>
        setTimeout(() => setGlintStep(step), idx * 55)
      );
      const dripTimers = [1, 2, 3, 4, 5, 0].map((step, idx) =>
        setTimeout(() => setDripStep(step), 260 + idx * 110)
      );
      stepTimers = [...glintTimers, ...dripTimers];
    };

    const initial = setTimeout(runAmbientCycle, 1100);
    const interval = setInterval(runAmbientCycle, 3200);

    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      stepTimers.forEach(clearTimeout);
    };
  }, [activeWarrior, reducedMotion]);

  // Gunslinger curling cigar smoke puff phase loop (slower when sleeping)
  useEffect(() => {
    if (reducedMotion || activeWarrior !== "gunslinger") return;
    const cadenceMs = isSleeping && !isHovered ? 520 : 320;
    const interval = setInterval(() => {
      setSmokePhase((prev) => (prev + 1) % 8);
    }, cadenceMs);
    return () => clearInterval(interval);
  }, [activeWarrior, isSleeping, isHovered, reducedMotion]);

  const handleMouseEnter = () => {
    setIsSleeping(false);
    setIsHovered(true);
    if (isTransitioningRef.current) return;

    if (activeWarrior === "berserker") {
      emitMotionEvent("warrior-hover-berserker", { label: "berserker-hover" });
    } else {
      emitMotionEvent("warrior-hover-gunslinger", { label: "gunslinger-hover" });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleClick = () => {
    if (isTransitioningRef.current) return;
    setIsSleeping(false);

    // State 3: Click 1 & Click 2 Signature Moves
    if (clickCount < 2) {
      const nextCount = clickCount + 1;
      setClickCount(nextCount);
      attackCounterRef.current += 1;
      const fxId = attackCounterRef.current;

      if (activeWarrior === "berserker") {
        setActiveAttack("cleave");
        setAttackFx({ id: fxId, kind: "cleave" });
        emitMotionEvent("warrior-attack-berserker", { count: nextCount });
        scheduleTimer(() => onBoxBounce("cleave"), 70);
        scheduleTimer(() => setActiveAttack(null), 320);
        scheduleTimer(
          () => setAttackFx((cur) => (cur?.id === fxId ? null : cur)),
          480
        );
        return;
      }

      // Gunslinger Click 1: Revolver Fan (3 rapid shots 110ms apart)
      if (nextCount === 1) {
        setActiveAttack("revolver");
        setAttackFx({ id: fxId, kind: "revolver" });
        emitMotionEvent("warrior-attack-revolver", { count: 1 });
        setShotFlashIdx(1);
        scheduleTimer(() => setShotFlashIdx(0), 65);
        scheduleTimer(() => setShotFlashIdx(2), 110);
        scheduleTimer(() => setShotFlashIdx(0), 175);
        scheduleTimer(() => setShotFlashIdx(3), 220);
        scheduleTimer(() => setShotFlashIdx(0), 285);
        scheduleTimer(() => setActiveAttack(null), 340);
        scheduleTimer(
          () => setAttackFx((cur) => (cur?.id === fxId ? null : cur)),
          540
        );
        return;
      }

      // Gunslinger Click 2: Double-Barrel Shotgun Blast
      setActiveAttack("shotgun");
      setAttackFx({ id: fxId, kind: "shotgun" });
      emitMotionEvent("warrior-attack-shotgun", { count: 2 });
      onBoxBounce("shotgun");
      scheduleTimer(() => setActiveAttack(null), 360);
      scheduleTimer(
        () => setAttackFx((cur) => (cur?.id === fxId ? null : cur)),
        520
      );
      return;
    }

    // State 4: Click 3 Tag-Out Swap between 1/2 and 2/2 (~460ms lock)
    isTransitioningRef.current = true;
    const nextWarrior: WarriorId =
      activeWarrior === "berserker" ? "gunslinger" : "berserker";

    emitMotionEvent("warrior-swap", {
      label: `${activeWarrior}->${nextWarrior}`,
    });
    setActiveAttack(null);
    setShotFlashIdx(0);
    setAttackFx(null);
    setTransition({ from: activeWarrior, to: nextWarrior, phase: "exit" });

    scheduleTimer(() => {
      onWarriorChange(nextWarrior);
      setClickCount(0);
      setTransition({ from: activeWarrior, to: nextWarrior, phase: "enter" });
      if (nextWarrior === "berserker") {
        onBoxBounce("land");
      }
    }, 210);

    scheduleTimer(() => {
      setTransition(null);
      isTransitioningRef.current = false;
    }, 460);
  };

  const meta = WARRIOR_META[activeWarrior];
  const isBerserker = activeWarrior === "berserker";
  const isSleepingActive =
    isSleeping && !isHovered && !activeAttack && !transition;

  const stance: WarriorStance = activeAttack
    ? activeAttack
    : isSleepingActive
      ? "sleep"
      : isHovered
        ? "hover"
        : "idle";

  const getSwapAnimation = () => {
    if (reducedMotion) {
      return { x: 0, y: 0, scale: 1, scaleX: 1, opacity: 1 };
    }
    if (transition?.phase === "exit") {
      if (transition.from === "berserker") {
        return { x: 0, y: 6, scale: 0.78, scaleX: 1, opacity: 0 };
      }
      return { x: 0, y: -4, scale: 0.82, scaleX: 1, opacity: 0 };
    }
    if (activeAttack === "cleave") {
      return { x: 3, y: [0, -8, 0], scale: 1, scaleX: 1, opacity: 1 };
    }
    if (activeAttack === "shotgun") {
      return { x: [0, -3, 0], y: 0, scale: 1, scaleX: 1, opacity: 1 };
    }
    return { x: 0, y: 0, scale: 1, scaleX: 1, opacity: 1 };
  };

  const getEnterInitial = () => {
    if (reducedMotion || !transition || transition.phase !== "enter") {
      return false;
    }
    if (transition.to === "berserker") {
      return { x: 0, y: -26, scale: 0.92, scaleX: 1, opacity: 0 };
    }
    return { x: 0, y: -18, scale: 0.9, scaleX: 1.12, opacity: 0 };
  };

  const buttonAriaLabel = `${meta.label.toLowerCase()} warrior buddy (${meta.indexLabel}) — ${
    clickCount === 0
      ? "click for signature move, 3 clicks to swap"
      : clickCount === 1
        ? "2 more clicks to swap"
        : "click to tag out to next character"
  }`;

  return (
    <>
      {/* Berserker Colossal Cleave: crimson-and-steel crescent slash arc + 7 sparks */}
      <AnimatePresence>
        {attackFx?.kind === "cleave" && !reducedMotion ? (
          <span
            key={`cleave-fx-${attackFx.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 overflow-visible"
          >
            <motion.svg
              viewBox="0 0 280 56"
              preserveAspectRatio="none"
              className="absolute -inset-x-4 -inset-y-2 w-[calc(100%+32px)] h-[calc(100%+16px)] overflow-visible"
            >
              <motion.path
                d="M 8 48 Q 142 2 272 16"
                fill="none"
                stroke="#DC2626"
                strokeWidth="7"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.95 }}
                animate={{ pathLength: 1, opacity: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                style={{ filter: "drop-shadow(0 0 8px rgba(239,68,68,0.9))" }}
              />
              <motion.path
                d="M 12 45 Q 142 6 268 17"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              />
            </motion.svg>

            {CLEAVE_SPARKS.map((spark, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 0.4, x: spark.dx, y: spark.dy }}
                transition={{ duration: 0.34, delay: idx * 0.018, ease: "easeOut" }}
                style={{
                  left: spark.x,
                  top: spark.y,
                  backgroundColor: spark.color,
                }}
                className="absolute w-[3px] h-[3px]"
              />
            ))}
          </span>
        ) : null}
      </AnimatePresence>

      {/* Gunslinger Click 1 — Revolver Fan: 3 brass shell casings bouncing off box border */}
      <AnimatePresence>
        {attackFx?.kind === "revolver" && !reducedMotion ? (
          <span
            key={`revolver-fx-${attackFx.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute -top-[24px] sm:-top-[28px] right-[35px] sm:right-[38px] z-40 overflow-visible"
          >
            {[0, 1, 2].map((idx) => (
              <motion.span
                key={idx}
                initial={{ x: 14, y: -16, rotate: 0, opacity: 1 }}
                animate={{
                  x: [14, 24 + idx * 8, 32 + idx * 10, 38 + idx * 12],
                  y: [-16, -32 - idx * 3, 17, 9],
                  rotate: [0, 160, 310, 460],
                  opacity: [1, 1, 0.95, 0],
                }}
                transition={{
                  duration: 0.36,
                  delay: idx * 0.11,
                  times: [0, 0.35, 0.72, 1],
                  ease: "easeOut",
                }}
                className="absolute w-[3px] h-[2px] bg-amber-400 shadow-[0_0_5px_rgba(245,158,11,0.8)]"
              />
            ))}
          </span>
        ) : null}
      </AnimatePresence>

      {/* Gunslinger Click 2 — Double-Barrel Shotgun Blast: wide flare + billowing smoke rings */}
      <AnimatePresence>
        {attackFx?.kind === "shotgun" && !reducedMotion ? (
          <span
            key={`shotgun-fx-${attackFx.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute -top-[40px] sm:-top-[46px] right-0 sm:-right-1 z-40 overflow-visible"
          >
            <motion.span
              initial={{ scaleX: 0.2, scaleY: 0.6, opacity: 1 }}
              animate={{ scaleX: 1.5, scaleY: 1.25, opacity: 0 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              style={{ transformOrigin: "left center" }}
              className="block w-12 h-5 rounded-r-full bg-gradient-to-r from-amber-200 via-amber-500/85 to-orange-600/0 blur-[0.5px]"
            />
            {SHOTGUN_SMOKE.map((puff, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0.9, scale: 0.6, x: 4, y: -10 }}
                animate={{
                  opacity: 0,
                  scale: 1.8,
                  x: puff.dx,
                  y: -10 + puff.dy,
                }}
                transition={{ duration: 0.44, delay: idx * 0.03, ease: "easeOut" }}
                style={{
                  width: puff.size,
                  height: puff.size,
                  backgroundColor: puff.color,
                }}
                className="absolute rounded-full"
              />
            ))}
          </span>
        ) : null}
      </AnimatePresence>

      {/* Perched Pixel Character Button */}
      <motion.button
        type="button"
        data-warrior-buddy="true"
        data-warrior-active={activeWarrior}
        data-warrior-clicks={clickCount}
        data-warrior-stance={stance}
        aria-label={buttonAriaLabel}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
        onClick={handleClick}
        initial={
          animateSpawnDrop && !reducedMotion
            ? { opacity: 0, y: -26, scale: 0.68 }
            : false
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          animateSpawnDrop && !reducedMotion
            ? { type: "spring", stiffness: 450, damping: 20 }
            : { duration: 0.15 }
        }
        className="absolute -top-[68px] sm:-top-[82px] right-0 sm:-right-1 origin-bottom-right z-30 cursor-pointer select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/70 rounded"
      >
        <span className="relative block">
          {/* Tag-Out Exit FX: Berserker crimson ember & dark-smoke burst */}
          {!reducedMotion &&
          transition?.phase === "exit" &&
          transition.from === "berserker" ? (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0">
              {BERSERKER_EXIT_BURST.map((puff, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, scale: 0.6, x: 36, y: 44 }}
                  animate={{
                    opacity: 0,
                    scale: 1.6,
                    x: 36 + puff.dx,
                    y: 44 + puff.dy,
                  }}
                  transition={{ duration: 0.21, ease: "easeOut" }}
                  style={{
                    width: puff.size,
                    height: puff.size,
                    backgroundColor: puff.color,
                  }}
                  className="absolute rounded-[1px]"
                />
              ))}
              <motion.span
                initial={{ opacity: 0.95, scaleX: 0.4 }}
                animate={{ opacity: 0, scaleX: 1.7 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-12 h-1 bg-red-500 shadow-[0_0_10px_#EF4444]"
              />
            </span>
          ) : null}

          {/* Tag-Out Exit FX: Gunslinger flash-pellet dust & amber ember cloud */}
          {!reducedMotion &&
          transition?.phase === "exit" &&
          transition.from === "gunslinger" ? (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0">
              {GUNSLINGER_EXIT_CLOUD.map((puff, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0.95, scale: 0.6, x: 36, y: 50 }}
                  animate={{
                    opacity: 0,
                    scale: 1.65,
                    x: 36 + puff.dx,
                    y: 50 + puff.dy,
                  }}
                  transition={{ duration: 0.21, ease: "easeOut" }}
                  style={{
                    width: puff.size,
                    height: puff.size,
                    backgroundColor: puff.color,
                  }}
                  className="absolute rounded-full"
                />
              ))}
            </span>
          ) : null}

          {/* Berserker Entry Ground-Slam Shockwave */}
          {!reducedMotion &&
          transition?.phase === "enter" &&
          transition.to === "berserker" ? (
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0.95, scaleX: 0.35, scaleY: 0.5 }}
              animate={{ opacity: 0, scaleX: 1.6, scaleY: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-3 rounded-full border border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.85)]"
            />
          ) : null}

          {/* Tiny sleepy z pixel when Hit naps */}
          {isSleepingActive ? (
            <motion.span
              aria-hidden="true"
              animate={
                reducedMotion
                  ? { opacity: 0.7 }
                  : { y: [0, -5, 0], opacity: [0.35, 0.9, 0.35] }
              }
              transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
              className={`pointer-events-none absolute top-1 right-2 font-mono text-[9px] leading-none ${
                isBerserker ? "text-red-400" : "text-amber-300"
              }`}
            >
              z
            </motion.span>
          ) : null}

          {/* Active Multi-Layer Sprite */}
          <motion.span
            key={`${activeWarrior}-${transition?.phase ?? "steady"}`}
            initial={getEnterInitial()}
            animate={getSwapAnimation()}
            transition={{
              duration: activeAttack === "cleave" ? 0.28 : transition ? 0.21 : 0.14,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="block origin-bottom-right"
          >
            <WarriorSprite
              warrior={activeWarrior}
              stance={stance}
              idleFrame={idleFrame}
              glintStep={glintStep}
              dripStep={dripStep}
              smokePhase={smokePhase}
              shotFlashIdx={shotFlashIdx}
              reducedMotion={reducedMotion}
              className="w-[70px] h-[70px] sm:w-[84px] sm:h-[84px]"
            />
          </motion.span>
        </span>
      </motion.button>

      {/* Discoverable Swap Hint Tag beside character (above character on narrow mobile) */}
      <span
        aria-hidden="true"
        data-warrior-hint="true"
        className={`pointer-events-none select-none absolute -top-[82px] right-0 sm:-top-[21px] sm:right-auto sm:left-[calc(100%+10px)] z-30 inline-flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded border whitespace-nowrap leading-none transition-colors duration-200 ${
          clickCount === 2
            ? isBerserker
              ? "bg-[#1C0A0C]/95 border-red-500/70 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.22)]"
              : "bg-[#1A1308]/95 border-amber-500/70 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.22)]"
            : "bg-[#101014]/95 border-white/15 text-zinc-400"
        }`}
      >
        {clickCount === 0 ? (
          <>
            <span>
              {meta.label} · {meta.indexLabel}
            </span>
            <span className="inline-flex items-center gap-[3px]">
              {[1, 2].map((idx) => {
                const filled = idx === meta.indexNum;
                return (
                  <span
                    key={idx}
                    className={`w-[4px] h-[4px] rounded-full ${
                      filled
                        ? isBerserker
                          ? "bg-red-500"
                          : "bg-amber-400"
                        : "border border-zinc-500"
                    }`}
                  />
                );
              })}
            </span>
            {isHovered ? (
              <span className="hidden sm:inline text-zinc-300">
                <span className="text-zinc-600 mr-1">·</span>
                click ×3 to swap
              </span>
            ) : null}
          </>
        ) : clickCount === 1 ? (
          <span className={reducedMotion ? "" : "animate-pulse"}>
            2 more to swap
          </span>
        ) : (
          <span>click to tag out →</span>
        )}
      </span>
    </>
  );
}
