"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { emitMotionEvent, subscribeMotionEvent } from "@/lib/motionEvents";
import {
  WARRIOR_META,
  WarriorSprite,
  type WarriorFacing,
  type WarriorId,
  type WarriorStance,
} from "./WarriorSprites";

export interface BannerActionSignal {
  id: number;
  kind: "shoot" | "slash";
  targetX: number;
  targetY: number;
  facing: WarriorFacing;
}

export interface AmbushOverlayState {
  from: WarriorId;
  to: WarriorId;
  phase: 1 | 2 | 3 | 4;
  targetXPct: number;
  attackerXPct: number;
  facingToTarget: WarriorFacing;
}

interface WarriorBuddyProps {
  activeWarrior: WarriorId;
  warriorXPct: number;
  warriorY: number;
  isDragging: boolean;
  isDropping: boolean;
  dropDurationMs: number;
  bannerSize: { width: number; height: number };
  cursorPos: { x: number; y: number } | null;
  bannerAction: BannerActionSignal | null;
  ambushState: AmbushOverlayState | null;
  reducedMotion: boolean;
  onDragStart: () => void;
  onDragMove: (nextCenterPx: number, nextY: number) => void;
  onDragEnd: (releaseCenterPx: number, releaseY: number) => void;
  onFourthWallAttack: (kind: "slash" | "shot", originX: number, originY: number) => void;
  onStartAmbushSwap: (from: WarriorId, to: WarriorId, currentXPct: number) => void;
}

const DRAG_THRESHOLD_PX = 6;

const SHELL_CASINGS = [0, 1, 2] as const;

export function getCharSizePx(bannerWidth: number): number {
  return bannerWidth > 0 && bannerWidth < 640 ? 96 : 132;
}

export function clampWarriorFloorPos(
  centerPx: number,
  yOffset: number,
  bannerWidth: number,
  bannerHeight: number
): { leftPx: number; centerPx: number; xPct: number; y: number } {
  const charW = getCharSizePx(bannerWidth);
  const halfW = charW / 2;
  // Never overlap the bottom-left circular avatar (ml-5 + 72px = 92px, or >= 18% on desktop)
  const minLeft = Math.max(bannerWidth * 0.18, 96);
  const maxLeft = Math.max(minLeft, bannerWidth - charW - 6);
  const clampedLeft = Math.min(maxLeft, Math.max(minLeft, centerPx - halfW));
  const clampedCenter = clampedLeft + halfW;
  const maxLift = Math.max(12, bannerHeight - charW + 8);
  const clampedY = Math.min(0, Math.max(-maxLift, yOffset));

  return {
    leftPx: clampedLeft,
    centerPx: clampedCenter,
    xPct: bannerWidth > 0 ? (clampedCenter / bannerWidth) * 100 : 50,
    y: clampedY,
  };
}

export function WarriorBuddy({
  activeWarrior,
  warriorXPct,
  warriorY,
  isDragging,
  isDropping,
  dropDurationMs,
  bannerSize,
  cursorPos,
  bannerAction,
  ambushState,
  reducedMotion,
  onDragStart,
  onDragMove,
  onDragEnd,
  onFourthWallAttack,
  onStartAmbushSwap,
}: WarriorBuddyProps) {
  const [clickCount, setClickCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [activeAttack, setActiveAttack] = useState<
    "cleave" | "revolver" | "fourthwall" | null
  >(null);
  const [shotFlashIdx, setShotFlashIdx] = useState(0);
  const [shellBurstId, setShellBurstId] = useState<number | null>(null);
  const [landingBounce, setLandingBounce] = useState(false);
  const [idleFrame, setIdleFrame] = useState<0 | 1 | 2 | 3>(0);
  const [glintStep, setGlintStep] = useState(0);
  const [dripStep, setDripStep] = useState(0);
  const [smokePhase, setSmokePhase] = useState(0);
  const [isSleeping, setIsSleeping] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const prevDroppingRef = useRef(false);
  const shellCounterRef = useRef(0);
  const suppressNextClickRef = useRef(false);

  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startCenterPx: number;
    startY: number;
    activeDrag: boolean;
  } | null>(null);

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

  // Reset click counter whenever active warrior switches
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setClickCount(0);
      setActiveAttack(null);
      setShotFlashIdx(0);
    });
    return () => cancelAnimationFrame(raf);
  }, [activeWarrior]);

  // Landing squash-and-stretch bounce when drop settles
  useEffect(() => {
    if (prevDroppingRef.current && !isDropping && !reducedMotion) {
      const raf = requestAnimationFrame(() => setLandingBounce(true));
      const t = setTimeout(() => setLandingBounce(false), 240);
      prevDroppingRef.current = isDropping;
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    }
    prevDroppingRef.current = isDropping;
  }, [isDropping, reducedMotion]);

  // React to empty-banner shoot/slash clicks
  useEffect(() => {
    if (!bannerAction) return;
    const raf = requestAnimationFrame(() => {
      setIsSleeping(false);
      if (bannerAction.kind === "shoot") {
        setActiveAttack("revolver");
        setShotFlashIdx(1);
        shellCounterRef.current += 1;
        setShellBurstId(shellCounterRef.current);
      } else {
        setActiveAttack("cleave");
      }
    });
    const tFlash = setTimeout(() => setShotFlashIdx(0), 75);
    const tEnd = setTimeout(() => setActiveAttack(null), 260);
    const tShell = setTimeout(() => setShellBurstId(null), 460);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(tFlash);
      clearTimeout(tEnd);
      clearTimeout(tShell);
    };
  }, [bannerAction]);

  // Sync Hit's sleep & wake signals
  useEffect(() => {
    return subscribeMotionEvent((type) => {
      if (type === "hit-sleep") {
        setIsSleeping(true);
      } else if (type === "hit-wake") {
        setIsSleeping(false);
      }
    });
  }, []);

  // 4-frame idle/hover animation cadence
  useEffect(() => {
    if (reducedMotion) return;
    const cadenceMs =
      activeWarrior === "berserker" && (isHovered || cursorPos !== null)
        ? 135
        : 280;
    const interval = setInterval(() => {
      setIdleFrame((prev) => ((prev + 1) % 4) as 0 | 1 | 2 | 3);
    }, cadenceMs);
    return () => clearInterval(interval);
  }, [activeWarrior, isHovered, cursorPos, reducedMotion]);

  // Berserker metallic blade glint & crimson blood droplet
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

  // Gunslinger gunsmoke puff loop
  useEffect(() => {
    if (reducedMotion || activeWarrior !== "gunslinger") return;
    const cadenceMs = isSleeping && !isHovered ? 520 : 320;
    const interval = setInterval(() => {
      setSmokePhase((prev) => (prev + 1) % 8);
    }, cadenceMs);
    return () => clearInterval(interval);
  }, [activeWarrior, isSleeping, isHovered, reducedMotion]);

  const bannerW = bannerSize.width || 690;
  const bannerH = bannerSize.height || 208;
  const charSize = getCharSizePx(bannerW);
  const clamped = clampWarriorFloorPos(
    (warriorXPct / 100) * bannerW,
    warriorY,
    bannerW,
    bannerH
  );

  const isAmbushing = Boolean(ambushState);

  const handleMouseEnter = () => {
    setIsSleeping(false);
    setIsHovered(true);
    if (isAmbushing || isDragging) return;

    if (activeWarrior === "berserker") {
      emitMotionEvent("warrior-hover-berserker", { label: "berserker-hover" });
    } else {
      emitMotionEvent("warrior-hover-gunslinger", { label: "gunslinger-hover" });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || isAmbushing) return;
    setIsSleeping(false);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer errors
    }

    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCenterPx: clamped.centerPx,
      startY: clamped.y,
      activeDrag: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId || isAmbushing) return;

    const dx = e.clientX - d.startClientX;
    const dy = e.clientY - d.startClientY;

    if (!d.activeDrag) {
      if (Math.hypot(dx, dy) <= DRAG_THRESHOLD_PX) return;
      d.activeDrag = true;
      onDragStart();
    }

    onDragMove(d.startCenterPx + dx, d.startY + dy);
  };

  const finishPointerDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore capture errors
    }

    const dx = e.clientX - d.startClientX;
    const dy = e.clientY - d.startClientY;
    const wasDrag = d.activeDrag;
    dragRef.current = null;

    if (wasDrag) {
      suppressNextClickRef.current = true;
      scheduleTimer(() => {
        suppressNextClickRef.current = false;
      }, 120);
      onDragEnd(d.startCenterPx + dx, d.startY + dy);
    }
  };

  const handleClick = () => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (isAmbushing || isDragging) return;
    setIsSleeping(false);

    // Clicks 1 & 2: Banner-contained Fourth-Wall Attack
    if (clickCount < 2) {
      const nextCount = clickCount + 1;
      setClickCount(nextCount);
      setActiveAttack("fourthwall");

      const originX = clamped.centerPx;
      const originY = bannerH - charSize * 0.52 + clamped.y;

      if (activeWarrior === "berserker") {
        emitMotionEvent("warrior-fourthwall-slash", { count: nextCount });
        onFourthWallAttack("slash", originX, originY);
      } else {
        emitMotionEvent("warrior-fourthwall-shot", { count: nextCount });
        setShotFlashIdx(1);
        scheduleTimer(() => setShotFlashIdx(0), 90);
        onFourthWallAttack("shot", originX, originY);
      }

      scheduleTimer(() => setActiveAttack(null), 520);
      return;
    }

    // Click 3: Dramatic 1.35s Ambush Elimination Swap
    const nextWarrior: WarriorId =
      activeWarrior === "berserker" ? "gunslinger" : "berserker";
    setClickCount(0);
    setActiveAttack(null);
    setShotFlashIdx(0);
    onStartAmbushSwap(activeWarrior, nextWarrior, clamped.xPct);
  };

  // Determine facing direction: cursor X > ambush > banner action > character default
  const defaultFacing: WarriorFacing =
    activeWarrior === "berserker" ? "left" : "right";

  const resolvedFacing: WarriorFacing =
    bannerAction && activeAttack
      ? bannerAction.facing
      : cursorPos && !isDragging && !isAmbushing
        ? cursorPos.x >= clamped.centerPx
          ? "right"
          : "left"
        : defaultFacing;

  // Compute local aim angle toward cursor (in canonical right-facing sprite coords)
  const shoulderX = clamped.centerPx;
  const shoulderY = bannerH - charSize * 0.46 + clamped.y;
  const isCursorAiming =
    Boolean(cursorPos) &&
    !isHovered &&
    !isDragging &&
    !isDropping &&
    !isAmbushing &&
    !activeAttack;

  let aimAngleDeg = 0;
  if (cursorPos && isCursorAiming) {
    const dxAbs = Math.max(14, Math.abs(cursorPos.x - shoulderX));
    const dy = cursorPos.y - shoulderY;
    aimAngleDeg = (Math.atan2(dy, dxAbs) * 180) / Math.PI;
  }

  // Ambush state overrides for outgoing victim (phase 1..3) and incoming winner (phase 4)
  const isOutgoingVictim =
    ambushState && ambushState.from === activeWarrior && ambushState.phase <= 3;
  const isVictimEliminated =
    ambushState && ambushState.from === activeWarrior && ambushState.phase >= 3;
  const isIncomingWinner =
    ambushState && ambushState.to === activeWarrior && ambushState.phase === 4;

  const meta = WARRIOR_META[activeWarrior];
  const isBerserker = activeWarrior === "berserker";
  const isSleepingActive =
    isSleeping &&
    !isHovered &&
    !isCursorAiming &&
    !activeAttack &&
    !isDragging &&
    !isAmbushing;

  const stance: WarriorStance = isDragging || isDropping
    ? "drag"
    : activeAttack
      ? activeAttack
      : isIncomingWinner && activeWarrior === "gunslinger"
        ? "hover"
        : isSleepingActive
          ? "sleep"
          : isHovered
            ? "hover"
            : isCursorAiming
              ? "aim"
              : "idle";

  const buttonAriaLabel = `${meta.label.toLowerCase()} warrior buddy (${meta.indexLabel}) — ${
    clickCount === 0
      ? "drag to move, click for fourth-wall strike, 3 clicks for ambush swap"
      : clickCount === 1
        ? "click again for fourth-wall strike, 2 more to ambush swap"
        : "click to trigger ambush swap"
  }`;

  const getMotionAnimate = () => {
    if (reducedMotion) {
      return { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 };
    }
    if (isVictimEliminated) {
      const knockDir = ambushState?.facingToTarget === "right" ? 18 : -18;
      return {
        x: knockDir,
        y: -10,
        scale: 0.72,
        scaleX: 1,
        scaleY: 1,
        opacity: 0,
      };
    }
    if (activeAttack === "fourthwall") {
      return {
        x: 0,
        y: -6,
        scale: isBerserker ? 1.38 : 1.3,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      };
    }
    if (activeAttack === "cleave") {
      const lungeDir = resolvedFacing === "right" ? 8 : -8;
      return {
        x: lungeDir,
        y: [0, -8, 0],
        scale: 1,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      };
    }
    if (activeAttack === "revolver") {
      const kickDir = resolvedFacing === "right" ? -4 : 4;
      return { x: [0, kickDir, 0], y: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 };
    }
    if (landingBounce) {
      return {
        x: 0,
        y: 0,
        scale: 1,
        scaleX: [1.15, 0.95, 1],
        scaleY: [0.84, 1.05, 1],
        opacity: 1,
      };
    }
    return { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 };
  };

  // Position smoothly transitions on floor dashes/swaps, instant while actively dragging
  const positionStyle = {
    left: `${clamped.leftPx}px`,
    bottom: `${-clamped.y}px`,
    width: `${charSize}px`,
    height: `${charSize}px`,
    transition:
      isDragging || reducedMotion
        ? "none"
        : isDropping
          ? `bottom ${dropDurationMs}ms cubic-bezier(0.55, 0.06, 0.68, 0.19), left 260ms ease-out`
          : "left 340ms cubic-bezier(0.22, 1, 0.36, 1), bottom 220ms ease-out",
  };

  return (
    <div
      style={positionStyle}
      className="absolute z-20 select-none"
      data-warrior-container="true"
    >
      {/* Ejecting brass shell casings on empty-banner Gunslinger shots */}
      <AnimatePresence>
        {shellBurstId !== null && !reducedMotion ? (
          <span
            key={`shell-fx-${shellBurstId}`}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[44%] z-30 overflow-visible"
          >
            {SHELL_CASINGS.slice(0, 1).map((idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                animate={{
                  x: resolvedFacing === "right" ? -26 : 26,
                  y: [0, -24, 34],
                  rotate: [0, 190, 390],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.42, ease: "easeOut" }}
                className="absolute w-[4px] h-[2.5px] bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.85)]"
              />
            ))}
          </span>
        ) : null}
      </AnimatePresence>

      {/* Interactive Pixel Character Button */}
      <button
        ref={buttonRef}
        type="button"
        data-warrior-buddy="true"
        data-warrior-active={activeWarrior}
        data-warrior-clicks={clickCount}
        data-warrior-stance={stance}
        data-warrior-dragging={isDragging ? "true" : "false"}
        data-warrior-facing={resolvedFacing}
        aria-label={buttonAriaLabel}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onClick={handleClick}
        style={{ touchAction: "none" }}
        className={`relative block w-full h-full origin-bottom select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/70 rounded ${
          isDragging
            ? "cursor-grabbing"
            : isAmbushing
              ? "cursor-default pointer-events-none"
              : "cursor-grab"
        }`}
      >
        <span className="relative block w-full h-full">
          {/* Sleepy pixel z */}
          {isSleepingActive ? (
            <motion.span
              aria-hidden="true"
              animate={
                reducedMotion
                  ? { opacity: 0.7 }
                  : { y: [0, -6, 0], opacity: [0.35, 0.9, 0.35] }
              }
              transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
              className={`pointer-events-none absolute top-2 sm:top-3 font-mono text-[10px] leading-none ${
                resolvedFacing === "left"
                  ? "left-5 sm:left-7"
                  : "right-5 sm:right-7"
              } ${isBerserker ? "text-red-400" : "text-amber-300"}`}
            >
              z
            </motion.span>
          ) : null}

          <motion.span
            key={`${activeWarrior}-${ambushState?.phase === 4 ? "winner" : "steady"}`}
            animate={getMotionAnimate()}
            transition={{
              duration:
                activeAttack === "fourthwall"
                  ? 0.22
                  : isVictimEliminated
                    ? 0.34
                    : landingBounce
                      ? 0.22
                      : 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="block origin-bottom w-full h-full"
          >
            <WarriorSprite
              warrior={activeWarrior}
              stance={stance}
              facing={resolvedFacing}
              aimAngleDeg={aimAngleDeg}
              isHitFlash={Boolean(
                isOutgoingVictim && ambushState && ambushState.phase >= 2
              )}
              idleFrame={idleFrame}
              glintStep={glintStep}
              dripStep={dripStep}
              smokePhase={smokePhase}
              shotFlashIdx={shotFlashIdx}
              reducedMotion={reducedMotion}
              className="w-[96px] h-[96px] sm:w-[132px] sm:h-[132px]"
            />
          </motion.span>
        </span>
      </button>

      {/* Discoverable Swap / Interaction Hint Tag cleanly above character */}
      {!isDragging && !isAmbushing ? (
        <span
          aria-hidden="true"
          data-warrior-hint="true"
          className={`pointer-events-none select-none absolute -top-5 sm:-top-4 z-30 inline-flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded border whitespace-nowrap leading-none transition-colors duration-200 ${
            clamped.xPct > 55 ? "right-0" : "left-0"
          } ${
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
                  drag or click ×3
                </span>
              ) : null}
            </>
          ) : clickCount === 1 ? (
            <span className={reducedMotion ? "" : "animate-pulse"}>
              2 more to ambush
            </span>
          ) : (
            <span>click to ambush →</span>
          )}
        </span>
      ) : null}
    </div>
  );
}
