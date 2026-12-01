"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { emitMotionEvent } from "@/lib/motionEvents";
import {
  CURSOR_PERSONAS,
  FigmaCursor,
  type CursorPersonaName,
} from "./FigmaCursor";

type TypePhase = "waiting" | "typing" | "pausing" | "gliding" | "done";

interface CursorTypewriterProps {
  text: string;
  children?: ReactNode;
  placeholder?: ReactNode;
  persona: CursorPersonaName;
  active: boolean;
  skipImmediately?: boolean;
  delayMs?: number;
  speed?: "heading" | "body";
  msPerChar?: number;
  showBoundingBox?: boolean;
  isMobile?: boolean;
  as?: "h1" | "h2" | "p" | "div" | "span";
  className?: string;
  onComplete?: () => void;
}

export function CursorTypewriter({
  text,
  children,
  placeholder,
  persona,
  active,
  skipImmediately = false,
  delayMs = 0,
  speed = "heading",
  msPerChar,
  showBoundingBox = false,
  isMobile = false,
  as = "span",
  className = "",
  onComplete,
}: CursorTypewriterProps) {
  const [phase, setPhase] = useState<TypePhase>(
    skipImmediately ? "done" : "waiting"
  );
  const [visibleCount, setVisibleCount] = useState<number>(
    skipImmediately ? text.length : 0
  );
  const startedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const personaConfig = CURSOR_PERSONAS[persona];

  useEffect(() => {
    if (skipImmediately) {
      startedRef.current = true;
      const raf = requestAnimationFrame(() => {
        setVisibleCount(text.length);
        setPhase("done");
      });
      return () => cancelAnimationFrame(raf);
    }

    if (!active || startedRef.current) return;
    startedRef.current = true;

    const baseRate = msPerChar ?? (speed === "heading" ? 55 : 14);
    // Keep long multi-paragraph body blocks brisk so hero finishes around ~3.2s
    const boundedRate =
      speed === "body" && text.length > 180
        ? Math.min(baseRate, 1550 / text.length)
        : baseRate;
    const speedFactor = isMobile ? 0.82 : 1;
    const effectiveRate = Math.max(3.5, boundedRate * speedFactor);
    const effectiveDelay = Math.round(delayMs * speedFactor);

    let cancelled = false;
    let rafId = 0;
    let pauseTimer: ReturnType<typeof setTimeout> | null = null;
    let glideTimer: ReturnType<typeof setTimeout> | null = null;
    let lastEmittedCount = 0;

    const startTimer = setTimeout(() => {
      if (cancelled) return;
      setPhase("typing");
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsedMs = now - startTime;
        const nextCount = Math.min(
          text.length,
          Math.max(1, Math.floor(elapsedMs / effectiveRate))
        );

        setVisibleCount(nextCount);

        const stepThreshold = speed === "heading" ? 2 : 3;
        if (
          nextCount - lastEmittedCount >= stepThreshold ||
          nextCount === 1
        ) {
          lastEmittedCount = nextCount;
          emitMotionEvent("type-char", {
            persona,
            char: text[nextCount - 1],
          });
        }

        if (nextCount < text.length) {
          rafId = requestAnimationFrame(tick);
        } else {
          setPhase("pausing");
          pauseTimer = setTimeout(() => {
            if (cancelled) return;
            setPhase("gliding");
            glideTimer = setTimeout(() => {
              if (!cancelled) {
                setPhase("done");
                onCompleteRef.current?.();
              }
            }, 300);
          }, 120);
        }
      };

      rafId = requestAnimationFrame(tick);
    }, effectiveDelay);

    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
      if (pauseTimer) clearTimeout(pauseTimer);
      if (glideTimer) clearTimeout(glideTimer);
    };
  }, [
    active,
    skipImmediately,
    delayMs,
    speed,
    msPerChar,
    text,
    persona,
    isMobile,
  ]);

  const effectivePhase: TypePhase = skipImmediately ? "done" : phase;
  const isComplete = effectivePhase === "done";
  const showCaret =
    effectivePhase === "typing" || effectivePhase === "pausing";
  const showCursor =
    effectivePhase === "typing" ||
    effectivePhase === "pausing" ||
    effectivePhase === "gliding";
  const showFrame =
    showBoundingBox &&
    (effectivePhase === "typing" || effectivePhase === "pausing");

  const currentSubstring =
    effectivePhase === "waiting"
      ? ""
      : effectivePhase === "done" ||
        effectivePhase === "pausing" ||
        effectivePhase === "gliding"
        ? text
        : text.slice(0, visibleCount);

  const isMultiParagraph = text.includes("\n\n");
  const placeholderParagraphs = isMultiParagraph ? text.split("\n\n") : null;
  const typedParagraphs = isMultiParagraph
    ? currentSubstring.split("\n\n")
    : null;

  const Tag = as;

  const renderCaretAndCursor = () => (
    <>
      {showCaret ? (
        <span
          aria-hidden="true"
          style={{ backgroundColor: personaConfig.color }}
          className="inline-block w-[2px] h-[1.05em] align-[-0.12em] ml-[1px] rounded-[1px]"
        />
      ) : null}
      {showCursor ? (
        <span
          aria-hidden="true"
          className={`relative inline-block w-0 h-0 align-middle transition-all duration-300 ease-out ${effectivePhase === "gliding"
            ? "opacity-0 translate-x-6 translate-y-3"
            : "opacity-100"
            }`}
        >
          <span className="absolute left-0.5 top-1 z-30">
            <FigmaCursor
              persona={persona}
              flipLabelLeft={isMobile && visibleCount > text.length * 0.58}
            />
          </span>
        </span>
      ) : null}
    </>
  );

  return (
    <Tag className={`relative block max-w-full ${className}`}>
      {/* Invisible full placeholder reserves exact wrapped height and line breaks (CLS = 0) */}
      <span
        aria-hidden="true"
        className="invisible select-none block"
      >
        {placeholder ??
          children ??
          (placeholderParagraphs ? (
            <span className="block space-y-3">
              {placeholderParagraphs.map((para, idx) => (
                <span key={idx} className="block">
                  {para}
                </span>
              ))}
            </span>
          ) : (
            text
          ))}
      </span>

      {/* Optional subtle Figma text-tool bounding box for multi-line body blocks */}
      {showBoundingBox ? (
        <span
          aria-hidden="true"
          style={{ borderColor: personaConfig.color }}
          className={`pointer-events-none absolute -inset-x-2.5 -inset-y-2 rounded border transition-opacity duration-150 ${showFrame ? "opacity-55" : "opacity-0"
            }`}
        >
          <span
            style={{ backgroundColor: personaConfig.color }}
            className="absolute -top-0.5 -left-0.5 h-1 w-1"
          />
          <span
            style={{ backgroundColor: personaConfig.color }}
            className="absolute -top-0.5 -right-0.5 h-1 w-1"
          />
          <span
            style={{ backgroundColor: personaConfig.color }}
            className="absolute -bottom-0.5 -left-0.5 h-1 w-1"
          />
          <span
            style={{ backgroundColor: personaConfig.color }}
            className="absolute -bottom-0.5 -right-0.5 h-1 w-1"
          />
        </span>
      ) : null}

      {/* Live typed overlay (swaps seamlessly to rich children once typing finishes) */}
      <span className="absolute inset-0 block">
        {isComplete && children ? (
          children
        ) : typedParagraphs ? (
          <span className="block space-y-3">
            {typedParagraphs.map((para, idx) => {
              const isLast = idx === typedParagraphs.length - 1;
              return (
                <span key={idx} className="block">
                  {para}
                  {isLast ? renderCaretAndCursor() : null}
                </span>
              );
            })}
          </span>
        ) : (
          <span>
            {currentSubstring}
            {renderCaretAndCursor()}
          </span>
        )}
      </span>
    </Tag>
  );
}
