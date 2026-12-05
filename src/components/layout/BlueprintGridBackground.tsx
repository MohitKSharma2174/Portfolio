"use client";

import { useEffect, useRef, useState } from "react";
import { subscribeMotionEvent } from "@/lib/motionEvents";
import type { WarriorId } from "@/components/hero/WarriorSprites";

interface CellTrail {
  wing: "left" | "right";
  col: number;
  row: number;
  createdAt: number;
  peakAlpha: number;
}

interface WingGeometry {
  wingWidth: number;
  leftWingLeftPx: number;
  rightWingLeftPx: number;
}

// Matches BlueprintShell boundary ruler ticks: 8px minor, 40px (5x8px) major
const CELL_SIZE = 8;
const TRAIL_LIFETIME_MS = 650;
const BERSERKER_RGB = "239, 68, 68"; // #EF4444
const GUNSLINGER_RGB = "245, 158, 11"; // #F59E0B

const LEFT_WING_MASK =
  "linear-gradient(to left, black 0%, black 45%, transparent 100%)";
const RIGHT_WING_MASK =
  "linear-gradient(to right, black 0%, black 45%, transparent 100%)";

export function BlueprintGridBackground() {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const leftWingRef = useRef<HTMLDivElement>(null);
  const rightWingRef = useRef<HTMLDivElement>(null);
  const leftCanvasRef = useRef<HTMLCanvasElement>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement>(null);

  const activeWarriorRef = useRef<WarriorId>("berserker");
  const cellsRef = useRef<Map<string, CellTrail>>(new Map());
  const lastOuterRef = useRef<{
    wing: "left" | "right";
    x: number;
    y: number;
  } | null>(null);
  const canvasSizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const geomRef = useRef({ wingWidth: 0 });
  const reducedMotionRef = useRef(false);

  const [wingGeom, setWingGeom] = useState<WingGeometry | null>(null);

  // Sync active warrior hue via motionEvents ("warrior-changed")
  useEffect(() => {
    return subscribeMotionEvent((type, payload) => {
      if (
        type === "warrior-changed" &&
        (payload?.label === "berserker" || payload?.label === "gunslinger")
      ) {
        activeWarriorRef.current = payload.label;
      }
    });
  }, []);

  // Measure central console geometry & run 60fps outer-wing pixel trail canvases
  useEffect(() => {
    const centerEl = anchorRef.current?.parentElement;
    if (!centerEl || typeof window === "undefined") return;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mql.matches;

    const handleMqlChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        cellsRef.current.clear();
        const { width, height } = canvasSizeRef.current;
        leftCanvasRef.current?.getContext("2d")?.clearRect(0, 0, width, height);
        rightCanvasRef.current?.getContext("2d")?.clearRect(0, 0, width, height);
      }
    };
    mql.addEventListener("change", handleMqlChange);

    const syncGeometry = () => {
      const centerRect = centerEl.getBoundingClientRect();
      const viewportWidth =
        document.documentElement.clientWidth || window.innerWidth;
      const sideMargin = Math.max(0, (viewportWidth - centerRect.width) / 2);
      const wingWidth = Math.round(sideMargin * 0.85);
      const clientLeft = centerEl.clientLeft || 0;
      const paddingWidth = centerEl.clientWidth;

      // Position strictly outside central console border-box [centerLeft, centerRight]
      const leftWingLeftPx = -(wingWidth + clientLeft);
      const rightWingLeftPx = paddingWidth + clientLeft;

      geomRef.current = { wingWidth };
      setWingGeom((prev) =>
        prev &&
        prev.wingWidth === wingWidth &&
        prev.leftWingLeftPx === leftWingLeftPx &&
        prev.rightWingLeftPx === rightWingLeftPx
          ? prev
          : { wingWidth, leftWingLeftPx, rightWingLeftPx }
      );
    };

    syncGeometry();
    const rafInit = requestAnimationFrame(syncGeometry);
    const resizeObserver = new ResizeObserver(syncGeometry);
    resizeObserver.observe(centerEl);
    window.addEventListener("resize", syncGeometry, { passive: true });

    const activateOuterPoint = (
      wing: "left" | "right",
      clientX: number,
      clientY: number,
      centerLeft: number,
      centerRight: number,
      originTopViewport: number,
      now: number,
      peakAlpha: number
    ) => {
      const row = Math.floor((clientY - originTopViewport) / CELL_SIZE);
      if (row < 0) return;

      const col =
        wing === "left"
          ? Math.floor((clientX - centerLeft) / CELL_SIZE)
          : Math.floor((clientX - centerRight) / CELL_SIZE);

      // Strictly exclude any cell touching or overlapping [centerLeft, centerRight]
      if (wing === "left" && col >= 0) return;
      if (wing === "right" && col < 0) return;

      const key = `${wing}:${col}:${row}`;
      const existing = cellsRef.current.get(key);
      if (
        !existing ||
        peakAlpha >= existing.peakAlpha ||
        now - existing.createdAt > 110
      ) {
        cellsRef.current.set(key, {
          wing,
          col,
          row,
          createdAt: now,
          peakAlpha,
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reducedMotionRef.current) return;

      const { wingWidth } = geomRef.current;
      if (wingWidth < CELL_SIZE) {
        lastOuterRef.current = null;
        return;
      }

      const centerRect = centerEl.getBoundingClientRect();
      const centerLeft = centerRect.left;
      const centerRight = centerRect.right;
      const gridLeft = centerLeft - wingWidth;
      const gridRight = centerRight + wingWidth;
      const { clientX, clientY } = event;

      // Reset bridge point when inside central console or outside vertical/wing bounds
      if (
        (clientX >= centerLeft && clientX <= centerRight) ||
        clientX < gridLeft ||
        clientX > gridRight ||
        clientY < centerRect.top ||
        clientY > centerRect.bottom
      ) {
        lastOuterRef.current = null;
        return;
      }

      const wing: "left" | "right" = clientX < centerLeft ? "left" : "right";
      const now = performance.now();
      const prev = lastOuterRef.current;
      lastOuterRef.current = { wing, x: clientX, y: clientY };

      if (!prev || prev.wing !== wing) {
        activateOuterPoint(
          wing,
          clientX,
          clientY,
          centerLeft,
          centerRight,
          centerRect.top,
          now,
          0.5
        );
        return;
      }

      const dx = clientX - prev.x;
      const dy = clientY - prev.y;
      const dist = Math.hypot(dx, dy);
      const stepPx = CELL_SIZE * 0.5;
      const steps = Math.max(1, Math.min(64, Math.ceil(dist / stepPx)));

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const ix = prev.x + dx * t;
        const iy = prev.y + dy * t;
        activateOuterPoint(
          wing,
          ix,
          iy,
          centerLeft,
          centerRight,
          centerRect.top,
          now,
          0.5
        );

        // Subtle 1-cell stepped neighbor on fast sweeps
        if (dist > CELL_SIZE * 1.4 && i % 2 === 0) {
          const offsetX =
            Math.abs(dx) >= Math.abs(dy) ? 0 : dx >= 0 ? CELL_SIZE : -CELL_SIZE;
          const offsetY =
            Math.abs(dx) >= Math.abs(dy) ? (dy >= 0 ? CELL_SIZE : -CELL_SIZE) : 0;
          const nx = ix + offsetX;
          const ny = iy + offsetY;
          if (
            (wing === "left" && nx >= gridLeft && nx < centerLeft) ||
            (wing === "right" && nx > centerRight && nx <= gridRight)
          ) {
            activateOuterPoint(
              wing,
              nx,
              ny,
              centerLeft,
              centerRight,
              centerRect.top,
              now,
              0.3
            );
          }
        }
      }
    };

    const handlePointerLeave = () => {
      lastOuterRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    document.addEventListener("mouseleave", handlePointerLeave);

    let rafId = 0;

    const syncCanvas = (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      canvasSizeRef.current = { width, height, dpr };
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return { ctx, width, height, rect };
    };

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (document.hidden) return;

      const leftInfo = syncCanvas(leftCanvasRef.current);
      const rightInfo = syncCanvas(rightCanvasRef.current);

      if (leftInfo?.ctx) {
        leftInfo.ctx.clearRect(0, 0, leftInfo.width, leftInfo.height);
      }
      if (rightInfo?.ctx) {
        rightInfo.ctx.clearRect(0, 0, rightInfo.width, rightInfo.height);
      }

      if (reducedMotionRef.current || cellsRef.current.size === 0) return;

      const centerRect = centerEl.getBoundingClientRect();
      const rgb =
        activeWarriorRef.current === "berserker"
          ? BERSERKER_RGB
          : GUNSLINGER_RGB;

      for (const [key, cell] of cellsRef.current) {
        const age = now - cell.createdAt;
        if (age >= TRAIL_LIFETIME_MS) {
          cellsRef.current.delete(key);
          continue;
        }

        const t = age / TRAIL_LIFETIME_MS;
        const alpha = cell.peakAlpha * Math.pow(1 - t, 1.35);
        if (alpha <= 0.005) continue;

        if (cell.wing === "left" && leftInfo?.ctx) {
          const drawX = centerRect.left - leftInfo.rect.left + cell.col * CELL_SIZE;
          const drawY = centerRect.top - leftInfo.rect.top + cell.row * CELL_SIZE;
          if (
            drawX + CELL_SIZE >= 0 &&
            drawX <= leftInfo.width &&
            drawY + CELL_SIZE >= 0 &&
            drawY <= leftInfo.height
          ) {
            leftInfo.ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            leftInfo.ctx.fillRect(
              Math.round(drawX) + 1,
              Math.round(drawY) + 1,
              CELL_SIZE - 1,
              CELL_SIZE - 1
            );
          }
        } else if (cell.wing === "right" && rightInfo?.ctx) {
          const drawX = centerRect.right - rightInfo.rect.left + cell.col * CELL_SIZE;
          const drawY = centerRect.top - rightInfo.rect.top + cell.row * CELL_SIZE;
          if (
            drawX + CELL_SIZE >= 0 &&
            drawX <= rightInfo.width &&
            drawY + CELL_SIZE >= 0 &&
            drawY <= rightInfo.height
          ) {
            rightInfo.ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            rightInfo.ctx.fillRect(
              Math.round(drawX) + 1,
              Math.round(drawY) + 1,
              CELL_SIZE - 1,
              CELL_SIZE - 1
            );
          }
        }
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(rafInit);
      mql.removeEventListener("change", handleMqlChange);
      resizeObserver.disconnect();
      window.removeEventListener("resize", syncGeometry);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeave);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  const showWings = Boolean(wingGeom && wingGeom.wingWidth >= CELL_SIZE);

  return (
    <>
      <span
        ref={anchorRef}
        aria-hidden="true"
        data-blueprint-grid="true"
        data-wing-width={wingGeom?.wingWidth ?? 0}
        className="hidden"
      />

      {showWings && wingGeom ? (
        <>
          {/* Left Outer Graph-Paper Wing strictly [gridLeft, centerLeft] */}
          <div
            ref={leftWingRef}
            aria-hidden="true"
            data-blueprint-wing="left"
            style={{
              left: `${wingGeom.leftWingLeftPx}px`,
              width: `${wingGeom.wingWidth}px`,
              backgroundPosition: `${wingGeom.wingWidth}px 0px`,
              WebkitMaskImage: LEFT_WING_MASK,
              maskImage: LEFT_WING_MASK,
            }}
            className="pointer-events-none absolute inset-y-0 z-0 blueprint-graph-grid"
          >
            <canvas
              ref={leftCanvasRef}
              data-grid-trail-canvas="left"
              className="sticky top-0 block w-full h-[100dvh] pointer-events-none"
            />
          </div>

          {/* Right Outer Graph-Paper Wing strictly [centerRight, gridRight] */}
          <div
            ref={rightWingRef}
            aria-hidden="true"
            data-blueprint-wing="right"
            style={{
              left: `${wingGeom.rightWingLeftPx}px`,
              width: `${wingGeom.wingWidth}px`,
              backgroundPosition: "0px 0px",
              WebkitMaskImage: RIGHT_WING_MASK,
              maskImage: RIGHT_WING_MASK,
            }}
            className="pointer-events-none absolute inset-y-0 z-0 blueprint-graph-grid"
          >
            <canvas
              ref={rightCanvasRef}
              data-grid-trail-canvas="right"
              className="sticky top-0 block w-full h-[100dvh] pointer-events-none"
            />
          </div>
        </>
      ) : null}
    </>
  );
}
