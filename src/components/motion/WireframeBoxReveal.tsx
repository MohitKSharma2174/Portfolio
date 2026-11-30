"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { emitMotionEvent } from "@/lib/motionEvents";
import {
  CURSOR_PERSONAS,
  FigmaCursor,
  type CursorPersonaName,
} from "./FigmaCursor";

type RevealPhase = "waiting" | "dragging" | "snapping" | "done";

interface WireframeBoxRevealProps {
  children: ReactNode;
  persona: CursorPersonaName;
  active: boolean;
  skipImmediately?: boolean;
  delayMs?: number;
  durationMs?: number;
  isMobile?: boolean;
  label?: string;
  className?: string;
}

// Evaluate cubic-bezier(0.22, 1, 0.36, 1) cleanly at t in [0, 1]
function cubicBezierEaseOut(t: number): number {
  const p1x = 0.22;
  const p1y = 1.0;
  const p2x = 0.36;
  const p2y = 1.0;

  const sampleX = (u: number) =>
    3 * (1 - u) * (1 - u) * u * p1x +
    3 * (1 - u) * u * u * p2x +
    u * u * u;
  const sampleDX = (u: number) =>
    3 * (1 - u) * (1 - u) * p1x +
    6 * (1 - u) * u * (p2x - p1x) +
    3 * u * u * (1 - p2x);
  const sampleY = (u: number) =>
    3 * (1 - u) * (1 - u) * u * p1y +
    3 * (1 - u) * u * u * p2y +
    u * u * u;

  let u = t;
  for (let i = 0; i < 5; i++) {
    const err = sampleX(u) - t;
    const dx = sampleDX(u);
    if (Math.abs(err) < 1e-4 || Math.abs(dx) < 1e-5) break;
    u -= err / dx;
  }
  return Math.min(1, Math.max(0, sampleY(Math.min(1, Math.max(0, u)))));
}

export function WireframeBoxReveal({
  children,
  persona,
  active,
  skipImmediately = false,
  delayMs = 0,
  durationMs = 650,
  isMobile = false,
  label,
  className = "",
}: WireframeBoxRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const [phase, setPhase] = useState<RevealPhase>(
    skipImmediately ? "done" : "waiting"
  );
  const [boxMetrics, setBoxMetrics] = useState({
    curW: 0,
    curH: 0,
    targetW: 0,
    targetH: 0,
  });

  useEffect(() => {
    if (skipImmediately) {
      startedRef.current = true;
      const raf = requestAnimationFrame(() => setPhase("done"));
      return () => cancelAnimationFrame(raf);
    }

    if (!active || startedRef.current) return;
    startedRef.current = true;

    const speedFactor = isMobile ? 0.78 : 1;
    const effectiveDelay = Math.round(delayMs * speedFactor);
    const effectiveDuration = Math.max(360, Math.round(durationMs * speedFactor));

    let rafId = 0;
    let snapTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const startTimer = setTimeout(() => {
      if (cancelled || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const targetW = Math.max(24, Math.round(rect.width));
      const targetH = Math.max(20, Math.round(rect.height));

      setPhase("dragging");
      setBoxMetrics({ curW: 4, curH: 4, targetW, targetH });
      emitMotionEvent("box-drag-start", {
        persona,
        label,
        width: targetW,
        height: targetH,
      });

      const startTime = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const rawProgress = Math.min(1, (now - startTime) / effectiveDuration);
        const eased = cubicBezierEaseOut(rawProgress);
        const curW = Math.max(4, Math.round(targetW * eased));
        const curH = Math.max(4, Math.round(targetH * eased));

        setBoxMetrics({ curW, curH, targetW, targetH });

        if (rawProgress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          emitMotionEvent("box-snap", {
            persona,
            label,
            width: targetW,
            height: targetH,
          });
          setPhase("snapping");
          snapTimer = setTimeout(() => {
            if (!cancelled) {
              setPhase("done");
            }
          }, 300);
        }
      };

      rafId = requestAnimationFrame(step);
    }, effectiveDelay);

    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
      if (snapTimer) clearTimeout(snapTimer);
    };
  }, [active, skipImmediately, delayMs, durationMs, persona, label, isMobile]);

  const effectivePhase: RevealPhase = skipImmediately ? "done" : phase;
  const personaConfig = CURSOR_PERSONAS[persona];
  const { curW, curH, targetW, targetH } = boxMetrics;
  const isNearRightEdge = isMobile && targetW > 0 && curW > targetW * 0.65;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Real component always holds exact layout dimensions (CLS = 0) */}
      <div
        className={
          skipImmediately
            ? "opacity-100"
            : effectivePhase === "done" || effectivePhase === "snapping"
              ? "opacity-100 transition-opacity duration-150"
              : "opacity-0 pointer-events-none select-none"
        }
      >
        {children}
      </div>

      {/* Live wireframe box-drag overlay */}
      {(effectivePhase === "dragging" || effectivePhase === "snapping") && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-30"
        >
          <div
            style={{
              width: curW,
              height: curH,
              borderColor: personaConfig.color,
              backgroundColor:
                effectivePhase === "snapping"
                  ? "transparent"
                  : personaConfig.tint,
            }}
            className={`relative border overflow-hidden rounded-lg transition-opacity duration-150 ${
              effectivePhase === "snapping" ? "opacity-0" : "opacity-100"
            }`}
          >
            {/* Subtle 0.22 ghost preview materializing inside drag box */}
            <div
              style={{
                width: targetW || "100%",
                height: targetH || "100%",
              }}
              className="opacity-[0.22] pointer-events-none select-none"
            >
              {children}
            </div>
          </div>

          {/* Live W × H monospace dimension pill directly beneath expanding rectangle */}
          {effectivePhase === "dragging" && (
            <div
              style={{
                left: curW / 2,
                top: curH + 6,
                backgroundColor: personaConfig.color,
              }}
              className="absolute -translate-x-1/2 font-mono text-[10px] font-semibold tracking-tight px-1.5 py-0.5 rounded text-zinc-950 shadow-md whitespace-nowrap leading-none"
            >
              {curW} × {curH}
            </div>
          )}

          {/* Assigned multiplayer cursor tracking bottom-right corner & gliding out cleanly */}
          <div
            style={{
              transform:
                effectivePhase === "snapping"
                  ? `translate(${curW + 22}px, ${curH + 14}px)`
                  : `translate(${curW}px, ${curH}px)`,
            }}
            className={`absolute top-0 left-0 transition-all duration-300 ease-out ${
              effectivePhase === "snapping" ? "opacity-0" : "opacity-100"
            }`}
          >
            <FigmaCursor persona={persona} flipLabelLeft={isNearRightEdge} />
          </div>
        </div>
      )}
    </div>
  );
}
