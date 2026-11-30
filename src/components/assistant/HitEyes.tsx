"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export type HitMood =
  | "idle"
  | "curious"
  | "thinking"
  | "happy"
  | "startled"
  | "dizzy"
  | "sleeping"
  | "poked"
  | "gforce-up"
  | "gforce-down"
  | "heart";

interface HitEyesProps {
  mood?: HitMood;
  size?: "sm" | "lg";
  dragLag?: { x: number; y: number };
  gazeOffset?: { x: number; y: number } | null;
  onBlink?: () => void;
}

export function HitEyes({
  mood = "idle",
  size = "sm",
  dragLag = { x: 0, y: 0 },
  gazeOffset = null,
  onBlink,
}: HitEyesProps) {
  const isLg = size === "lg";
  const clusterRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<HTMLSpanElement>(null);
  const rightPupilRef = useRef<HTMLSpanElement>(null);
  const onBlinkRef = useRef(onBlink);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    onBlinkRef.current = onBlink;
  }, [onBlink]);

  // Natural randomized blinking every 3.2s - 6.5s (only in awake/tracking moods)
  useEffect(() => {
    if (
      mood === "sleeping" ||
      mood === "dizzy" ||
      mood === "poked" ||
      mood === "heart" ||
      mood === "happy"
    ) {
      return;
    }

    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    let openTimeout: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const scheduleBlink = () => {
      const delay = 3200 + Math.random() * 3300;
      blinkTimeout = setTimeout(() => {
        if (cancelled) return;
        setBlinking(true);
        openTimeout = setTimeout(() => {
          if (cancelled) return;
          setBlinking(false);
          onBlinkRef.current?.();
          scheduleBlink();
        }, 130);
      }, delay);
    };

    scheduleBlink();

    return () => {
      cancelled = true;
      if (blinkTimeout) clearTimeout(blinkTimeout);
      if (openTimeout) clearTimeout(openTimeout);
    };
  }, [mood]);

  // Smooth cursor-tracking pupils (paused during automated gaze, gforce, or startled)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (
      gazeOffset ||
      mood === "startled" ||
      mood === "gforce-up" ||
      mood === "gforce-down"
    ) {
      return;
    }

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;
    let pending = false;

    const applyPupilOffset = () => {
      pending = false;
      const cluster = clusterRef.current;
      if (!cluster) return;
      const rect = cluster.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = latestX - centerX;
      const dy = latestY - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const maxPull = Math.min(1, dist / 220);
      const scaleX = isLg ? 4.4 : 2.4;
      const scaleY = isLg ? 4.0 : 2.2;
      const offsetX = (dx / dist) * scaleX * maxPull;
      const offsetY = (dy / dist) * scaleY * maxPull;

      const transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`;
      if (leftPupilRef.current) leftPupilRef.current.style.transform = transform;
      if (rightPupilRef.current)
        rightPupilRef.current.style.transform = transform;
    };

    const handlePointerMove = (event: PointerEvent) => {
      latestX = event.clientX;
      latestY = event.clientY;
      if (!pending) {
        pending = true;
        rafId = requestAnimationFrame(applyPupilOffset);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mood, gazeOffset, isLg]);

  // Apply automated gaze override, drag-velocity lag, or g-force directional displacement
  useEffect(() => {
    let transform = "";
    if (gazeOffset) {
      transform = `translate3d(${gazeOffset.x.toFixed(2)}px, ${gazeOffset.y.toFixed(2)}px, 0)`;
    } else if (mood === "startled") {
      transform = `translate3d(${dragLag.x.toFixed(2)}px, ${dragLag.y.toFixed(2)}px, 0)`;
    } else if (mood === "gforce-down") {
      transform = "translate3d(0px, -2.8px, 0) scaleY(1.22)";
    } else if (mood === "gforce-up") {
      transform = "translate3d(0px, 2.8px, 0) scaleY(1.22)";
    }

    if (transform) {
      if (leftPupilRef.current) leftPupilRef.current.style.transform = transform;
      if (rightPupilRef.current)
        rightPupilRef.current.style.transform = transform;
    }
  }, [mood, dragLag.x, dragLag.y, gazeOffset]);

  if (mood === "happy") {
    return (
      <div
        ref={clusterRef}
        aria-hidden="true"
        className={`inline-flex items-center justify-center shrink-0 ${
          isLg ? "gap-2 w-[56px] h-[28px]" : "gap-1 w-[26px] h-[14px]"
        }`}
      >
        {[0, 1].map((idx) => (
          <svg
            key={idx}
            width={isLg ? 18 : 10}
            height={isLg ? 14 : 8}
            viewBox="0 0 10 8"
            fill="none"
            className="text-amber-400"
          >
            <path
              d="M1.5 6C2.5 2.5 7.5 2.5 8.5 6"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>
    );
  }

  if (mood === "heart") {
    return (
      <motion.div
        ref={clusterRef}
        aria-hidden="true"
        initial={{ scale: 0.6 }}
        animate={{ scale: [0.6, 1.15, 1] }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="inline-flex items-center gap-0.5 w-[26px] h-[14px] justify-center shrink-0"
      >
        {[0, 1].map((idx) => (
          <svg
            key={idx}
            width="11"
            height="10"
            viewBox="0 0 12 11"
            fill="none"
            className="drop-shadow-[0_0_5px_rgba(251,113,133,0.65)]"
          >
            <path
              d="M6 10.1C6 10.1 1 6.9 1 3.6C1 2.1 2.2 1 3.6 1C4.5 1 5.4 1.5 6 2.3C6.6 1.5 7.5 1 8.4 1C9.8 1 11 2.1 11 3.6C11 6.9 6 10.1 6 10.1Z"
              fill={idx === 0 ? "#FB7185" : "#F59E0B"}
            />
          </svg>
        ))}
      </motion.div>
    );
  }

  if (mood === "dizzy") {
    return (
      <div
        ref={clusterRef}
        aria-hidden="true"
        className="inline-flex items-center gap-0.5 w-[26px] h-[14px] justify-center shrink-0"
      >
        {[0, 1].map((idx) => (
          <svg
            key={idx}
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            className="animate-spin [animation-duration:0.85s]"
          >
            <path
              d="M8 8C8 7.2 8.7 6.8 9.3 7.1C10.3 7.6 10.4 9.1 9.5 9.8C8.2 10.8 6.3 10.1 5.8 8.6C5.1 6.6 6.7 4.4 8.9 4.3C11.7 4.2 13.7 6.9 13 9.7"
              stroke={idx === 0 ? "#F59E0B" : "#F4F4F5"}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>
    );
  }

  if (mood === "sleeping") {
    return (
      <div
        ref={clusterRef}
        aria-hidden="true"
        className="relative inline-flex items-center gap-1 w-[26px] h-[14px] justify-center shrink-0"
      >
        {[0, 1].map((idx) => (
          <svg
            key={idx}
            width="10"
            height="7"
            viewBox="0 0 10 7"
            fill="none"
            className="text-zinc-400"
          >
            <path
              d="M1.5 2C2.5 5.2 7.5 5.2 8.5 2"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        ))}

        {/* Drifting z z indicators */}
        <motion.span
          animate={{ y: [1, -7], opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: "easeOut" }}
          className="pointer-events-none absolute -top-2 -right-1 font-mono text-[8px] font-semibold text-zinc-400 leading-none"
        >
          z
        </motion.span>
        <motion.span
          animate={{ y: [2, -9], opacity: [0, 0.7, 0] }}
          transition={{
            duration: 1.9,
            delay: 0.7,
            repeat: Infinity,
            ease: "easeOut",
          }}
          className="pointer-events-none absolute -top-3 right-0.5 font-mono text-[7px] font-semibold text-amber-400/80 leading-none"
        >
          z
        </motion.span>
      </div>
    );
  }

  if (mood === "poked") {
    return (
      <motion.div
        ref={clusterRef}
        aria-hidden="true"
        initial={{ x: 0 }}
        animate={{ x: [-2, 2, -1.5, 1.5, 0] }}
        transition={{ duration: 0.14 }}
        className="inline-flex items-center gap-1 w-[26px] h-[14px] justify-center shrink-0 text-amber-300"
      >
        <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
          <path
            d="M2 2L8 5L2 8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
          <path
            d="M8 2L2 5L8 8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    );
  }

  const isGforce = mood === "gforce-up" || mood === "gforce-down";

  const eyeHeightClass = blinking
    ? "scale-y-[0.12]"
    : mood === "thinking"
      ? "scale-y-[0.48] animate-pulse"
      : isGforce
        ? "scale-y-[0.72] scale-x-[1.06]"
        : mood === "startled"
          ? "scale-[1.16]"
          : mood === "curious"
            ? "scale-110"
            : "scale-100";

  const socketClass = `relative inline-flex items-center justify-center rounded-full bg-[#EFEFE8] transition-transform duration-100 overflow-hidden ${
    isLg ? "w-[20px] h-[24px]" : "w-[11px] h-[13px]"
  } ${
    isGforce
      ? "ring-1 ring-amber-400/75 shadow-[0_0_8px_rgba(245,158,11,0.45)]"
      : "ring-1 ring-white/25"
  } ${eyeHeightClass}`;

  const pupilClass = `rounded-full bg-[#09090B] transition-transform duration-75 ${
    isLg
      ? "w-[9px] h-[9px]"
      : mood === "startled"
        ? "w-[4px] h-[4px]"
        : "w-[5px] h-[5px]"
  }`;

  return (
    <div
      ref={clusterRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${
        isLg ? "gap-[9px] w-[56px] h-[28px]" : "gap-[4px] w-[26px] h-[14px]"
      }`}
    >
      <span className={socketClass}>
        <span ref={leftPupilRef} className={pupilClass} />
      </span>
      <span className={socketClass}>
        <span ref={rightPupilRef} className={pupilClass} />
      </span>
    </div>
  );
}
