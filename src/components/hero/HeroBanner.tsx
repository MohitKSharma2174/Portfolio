"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { WarriorId } from "./WarriorSprites";

interface HeroBannerProps {
  activeWarrior: WarriorId;
  reducedMotion: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  size: number;
  alpha: number;
  color: string;
}

interface BloodDrop {
  anchorIdx: number;
  state: "swelling" | "falling";
  timer: number;
  swellDuration: number;
  cooldown: number;
  x: number;
  y: number;
  vy: number;
  alpha: number;
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  curlPhase: number;
  warm: boolean;
}

const BERSERKER_PALETTE = ["#FF1E27", "#DC2626", "#FCA5A5"] as const;
const GUNSLINGER_PALETTE = ["#F59E0B", "#EA580C", "#D97706", "#FDBA74"] as const;

const SWORD_DRIP_ANCHORS: readonly (readonly [number, number])[] = [
  [0.49, 0.36],
  [0.57, 0.405],
  [0.64, 0.44],
  [0.695, 0.465],
];

const REVOLVER_BARREL_ANCHOR = [0.315, 0.342] as const;

const DUST_COUNT = 74;
const REPULSION_RADIUS = 105;

function projectBannerPoint(
  imgX: number,
  imgY: number,
  width: number,
  height: number,
  warrior: WarriorId
): { x: number; y: number } {
  const isBerserker = warrior === "berserker";
  const natW = 3168;
  const natH = 1344;

  const coverScale = Math.max(width / natW, height / natH);
  const drawnW = natW * coverScale;
  const drawnH = natH * coverScale;

  const isMobile = width < 640;
  const objX = isBerserker ? (isMobile ? 0.24 : 0.0) : 1.0;
  const objY = isBerserker ? (isMobile ? 0.18 : 0.16) : 0.08;

  const offsetX = (width - drawnW) * objX;
  const offsetY = (height - drawnH) * objY;

  const rawX = offsetX + imgX * drawnW;
  const rawY = offsetY + imgY * drawnH;

  // Match CSS scale-[1.03] with origin-top-left (Berserker) or origin-top-right (Gunslinger)
  const originX = isBerserker ? 0 : width;
  const scaleFactor = 1.03;

  return {
    x: originX + (rawX - originX) * scaleFactor,
    y: rawY * scaleFactor,
  };
}

function createDustMotes(
  width: number,
  height: number,
  warrior: WarriorId
): DustMote[] {
  const palette =
    warrior === "berserker" ? BERSERKER_PALETTE : GUNSLINGER_PALETTE;
  const motes: DustMote[] = [];

  for (let i = 0; i < DUST_COUNT; i++) {
    const baseVy = -(0.25 + Math.random() * 0.5);
    motes.push({
      x: Math.random() * Math.max(1, width),
      y: Math.random() * Math.max(1, height),
      vx: 0,
      vy: baseVy,
      baseVy,
      swayAmp: 0.12 + Math.random() * 0.26,
      swayFreq: 0.014 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      size: 1 + Math.random() * 1.5,
      alpha: 0.25 + Math.random() * 0.6,
      color: palette[i % palette.length],
    });
  }
  return motes;
}

function createBloodDrops(width: number, height: number): BloodDrop[] {
  return SWORD_DRIP_ANCHORS.map(([ax, ay], idx) => {
    const pt = projectBannerPoint(ax, ay, width, height, "berserker");
    return {
      anchorIdx: idx,
      state: "swelling",
      timer: -(idx * 48 + Math.random() * 35),
      swellDuration: 48, // ~0.8s at 60fps
      cooldown: 132 + Math.floor(Math.random() * 96), // staggered 2.2s - 3.8s cycle
      x: pt.x,
      y: pt.y,
      vy: 0,
      alpha: 0,
    };
  });
}

export function HeroBanner({ activeWarrior, reducedMotion }: HeroBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeWarriorRef = useRef<WarriorId>(activeWarrior);
  const prevWarriorRef = useRef<WarriorId>(activeWarrior);

  const [flashState, setFlashState] = useState<{
    key: number;
    warrior: WarriorId;
  } | null>(null);

  const motesRef = useRef<DustMote[]>([]);
  const dropsRef = useRef<BloodDrop[]>([]);
  const smokesRef = useRef<SmokeWisp[]>([]);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const isVisibleRef = useRef(true);
  const flashKeyRef = useRef(0);

  useEffect(() => {
    activeWarriorRef.current = activeWarrior;
    const { width, height } = sizeRef.current;

    if (width > 0 && height > 0) {
      motesRef.current = createDustMotes(width, height, activeWarrior);
      dropsRef.current =
        activeWarrior === "berserker" ? createBloodDrops(width, height) : [];
      smokesRef.current = [];
    }

    if (prevWarriorRef.current !== activeWarrior) {
      prevWarriorRef.current = activeWarrior;
      flashKeyRef.current += 1;
      const key = flashKeyRef.current;
      const raf = requestAnimationFrame(() => {
        setFlashState({ key, warrior: activeWarrior });
      });
      const clearTimer = setTimeout(() => {
        setFlashState(null);
      }, 460);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(clearTimer);
      };
    }
  }, [activeWarrior]);

  // Pointer tracking across banner (window listener avoids HUD/avatar dead zones)
  useEffect(() => {
    if (reducedMotion) return;

    const handlePointerMove = (event: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointerRef.current = { x, y, active: true };
      } else if (pointerRef.current.active) {
        pointerRef.current.active = false;
      }
    };

    const handlePointerLeaveWindow = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handlePointerLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeaveWindow);
    };
  }, [reducedMotion]);

  // DPR-scaled 60fps HTML5 canvas particle & ambient character FX simulation
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      motesRef.current = createDustMotes(
        width,
        height,
        activeWarriorRef.current
      );
      dropsRef.current =
        activeWarriorRef.current === "berserker"
          ? createBloodDrops(width, height)
          : [];
    };

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisibleRef.current = entry.isIntersecting;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const drawStaticReduced = () => {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);
      for (const m of motesRef.current) {
        ctx.globalAlpha = m.alpha * 0.75;
        ctx.fillStyle = m.color;
        const s = Math.max(1, Math.round(m.size));
        ctx.fillRect(Math.round(m.x), Math.round(m.y), s, s);
      }
      ctx.globalAlpha = 1;
    };

    if (reducedMotion) {
      drawStaticReduced();
      return () => {
        resizeObserver.disconnect();
        io.disconnect();
      };
    }

    let rafId = 0;
    let lastTs = performance.now();
    let smokeSpawnAcc = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dtMs = Math.min(48, Math.max(8, now - lastTs));
      lastTs = now;

      if (!isVisibleRef.current || document.hidden) return;

      const { width, height } = sizeRef.current;
      if (width <= 0 || height <= 0) return;

      const step = dtMs / 16.667;
      const warrior = activeWarriorRef.current;
      const pointer = pointerRef.current;

      ctx.clearRect(0, 0, width, height);

      // A. Cursor-reactive rising dust / embers
      const damp = Math.pow(0.92, step);
      for (const m of motesRef.current) {
        m.phase += m.swayFreq * step;
        const targetVx = Math.sin(m.phase) * m.swayAmp;

        if (pointer.active) {
          const dx = m.x - pointer.x;
          const dy = m.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.5 && distSq < REPULSION_RADIUS * REPULSION_RADIUS) {
            const dist = Math.sqrt(distSq);
            const strength = (1 - dist / REPULSION_RADIUS) * 0.92 * step;
            const nx = dx / dist;
            const ny = dy / dist;
            const swirl = m.phase % 2 > 1 ? 0.34 : -0.34;
            m.vx += (nx - ny * swirl) * strength;
            m.vy += (ny + nx * swirl) * strength;
          }
        }

        m.vx = m.vx * damp + targetVx * (1 - damp);
        m.vy = m.vy * damp + m.baseVy * (1 - damp);

        m.x += m.vx * step;
        m.y += m.vy * step;

        if (m.y < -4) {
          m.y = height + 3;
          m.x = Math.random() * width;
          m.vx = 0;
          m.vy = m.baseVy;
        } else if (m.y > height + 4) {
          m.y = -3;
        }
        if (m.x < -4) m.x = width + 3;
        else if (m.x > width + 4) m.x = -3;

        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        const sz = Math.max(1, Math.round(m.size));
        ctx.fillRect(Math.round(m.x), Math.round(m.y), sz, sz);
      }

      // B1. Berserker Mode: dripping blood drops from lower greatsword edge
      if (warrior === "berserker") {
        for (const drop of dropsRef.current) {
          drop.timer += step;
          if (drop.timer < 0) continue;

          const [ax, ay] = SWORD_DRIP_ANCHORS[drop.anchorIdx];
          const anchor = projectBannerPoint(ax, ay, width, height, "berserker");

          if (drop.state === "swelling") {
            drop.x = anchor.x;
            drop.y = anchor.y;
            const progress = Math.min(1, drop.timer / drop.swellDuration);
            drop.alpha = 0.4 + progress * 0.55;

            ctx.globalAlpha = drop.alpha;
            ctx.fillStyle = "#FF1E27";
            const dropH = progress > 0.65 ? 3 : 2;
            ctx.fillRect(Math.round(drop.x), Math.round(drop.y), 2, dropH);

            if (drop.timer >= drop.swellDuration) {
              drop.state = "falling";
              drop.vy = 0.25;
            }
          } else {
            drop.vy += 0.08 * step;
            drop.y += drop.vy * step;

            const fadeStart = height * 0.72;
            const fadeSpan = Math.max(16, height - fadeStart);
            drop.alpha =
              drop.y > fadeStart
                ? Math.max(0, 0.92 * (1 - (drop.y - fadeStart) / fadeSpan))
                : 0.92;

            if (drop.alpha > 0.02 && drop.y < height - 2) {
              ctx.globalAlpha = drop.alpha;
              ctx.fillStyle = "#DC2626";
              ctx.fillRect(Math.round(drop.x), Math.round(drop.y), 2, 3);
              ctx.fillStyle = "#FF1E27";
              ctx.fillRect(Math.round(drop.x), Math.round(drop.y) + 1, 1, 2);
            } else {
              drop.state = "swelling";
              drop.timer = -drop.cooldown;
              drop.vy = 0;
            }
          }
        }
      }

      // B2. Gunslinger Mode: thin barrel-heat smoke wisps from left-aimed revolver barrel tip
      if (warrior === "gunslinger") {
        const barrel = projectBannerPoint(
          REVOLVER_BARREL_ANCHOR[0],
          REVOLVER_BARREL_ANCHOR[1],
          width,
          height,
          "gunslinger"
        );

        // Subtle warm barrel-heat glow pulse right at revolver muzzle tip
        const heatAlpha = 0.2 + 0.12 * Math.sin(now * 0.005);
        ctx.globalAlpha = heatAlpha;
        ctx.fillStyle = "#EA580C";
        ctx.fillRect(Math.round(barrel.x) - 1, Math.round(barrel.y) - 1, 2, 2);

        smokeSpawnAcc += step;
        if (smokeSpawnAcc >= 5.2) {
          smokeSpawnAcc = 0;
          smokesRef.current.push({
            x: barrel.x + (Math.random() - 0.5) * 1.5,
            y: barrel.y - 1,
            vx: -0.07 - Math.random() * 0.08,
            vy: -(0.28 + Math.random() * 0.22),
            age: 0,
            maxAge: 130 + Math.random() * 35, // ~2.4s lifespan at 60fps
            size: 1.1 + Math.random() * 0.9,
            curlPhase: Math.random() * Math.PI * 2,
            warm: Math.random() < 0.4,
          });
          if (smokesRef.current.length > 42) {
            smokesRef.current.shift();
          }
        }

        for (let i = smokesRef.current.length - 1; i >= 0; i--) {
          const wisp = smokesRef.current[i];
          wisp.age += step;
          if (wisp.age >= wisp.maxAge || wisp.y < -6) {
            smokesRef.current.splice(i, 1);
            continue;
          }

          const t = wisp.age / wisp.maxAge;
          wisp.curlPhase += 0.055 * step;
          const curlVx = wisp.vx + Math.sin(wisp.curlPhase) * 0.16;
          wisp.x += curlVx * step;
          wisp.y += wisp.vy * step;

          const size = Math.max(1, Math.round(wisp.size + t * 2.0));
          const alpha =
            t < 0.16
              ? (t / 0.16) * 0.3
              : Math.max(0, 0.3 * (1 - (t - 0.16) / 0.84));

          ctx.globalAlpha = alpha;
          ctx.fillStyle =
            wisp.warm && t < 0.28
              ? t < 0.14
                ? "#EA580C"
                : "#FDBA74"
              : "rgba(228, 228, 231, 0.82)";
          ctx.fillRect(Math.round(wisp.x), Math.round(wisp.y), size, size);
        }
      }

      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
    };
  }, [reducedMotion]);

  const isBerserker = activeWarrior === "berserker";

  return (
    <div
      ref={containerRef}
      data-hero-banner="true"
      data-banner-warrior={activeWarrior}
      className="relative h-44 sm:h-52 rounded-xl overflow-hidden border border-white/[0.08] bg-[#08080A]"
    >
      {/* Synced Dual-Character Banner Artwork */}
      <AnimatePresence mode="sync" initial={false}>
        {isBerserker ? (
          <motion.div
            key="banner-berserker"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src="/banners/berserker-banner.png"
              alt="Crimson Berserker blueprint banner"
              fill
              priority
              sizes="(max-width: 640px) 100vw, 740px"
              className="object-cover object-[24%_18%] sm:object-[0%_16%] scale-[1.03] origin-top-left select-none pointer-events-none"
            />
          </motion.div>
        ) : (
          <motion.div
            key="banner-gunslinger"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src="/banners/gunslinger-banner.png"
              alt="Outlaw Gunslinger blueprint banner"
              fill
              priority
              sizes="(max-width: 640px) 100vw, 740px"
              className="object-cover object-[100%_8%] scale-[1.03] origin-top-right select-none pointer-events-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Seamless Dark Edge Vignette & Corner Mark Mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#08080A]/60 via-transparent to-[#08080A]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#08080A]/90 via-[#08080A]/15 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_96%_92%,#08080A_0%,#08080A_12%,transparent_28%)]"
      />

      {/* Color-Matched Swap Flash Overlay */}
      <AnimatePresence>
        {flashState && !reducedMotion ? (
          <motion.div
            key={flashState.key}
            aria-hidden="true"
            initial={{ opacity: 0.36 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className={`pointer-events-none absolute inset-0 z-10 ${
              flashState.warrior === "berserker"
                ? "bg-red-500/35"
                : "bg-gradient-to-br from-[#F59E0B]/35 via-[#EA580C]/30 to-[#D97706]/35"
            }`}
          />
        ) : null}
      </AnimatePresence>

      {/* 60fps Interactive Dust / Blood-Drip / Cigar-Smoke Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-banner-canvas="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      />

      {/* Subtle Top-Corner Blueprint Coordinate HUD (positioned away from character) */}
      <div className="relative z-20 h-full flex flex-col justify-between p-3 sm:p-4 pointer-events-none">
        <div
          className={`flex items-center font-mono text-[10px] tracking-[0.16em] text-zinc-400/75 drop-shadow-[0_1px_2px_rgba(8,8,10,0.95)] ${
            isBerserker ? "justify-end" : "justify-between"
          }`}
        >
          {isBerserker ? (
            <span>FIG.01 // BERSERKER</span>
          ) : (
            <span className="inline-flex items-center gap-3">
              <span>FIG.01 // GUNSLINGER</span>
              <span className="hidden sm:inline text-zinc-500/75">
                26.9124° N, 75.7873° E
              </span>
            </span>
          )}
        </div>
        <div className="flex items-center justify-end font-mono text-[10px] tracking-[0.16em] text-zinc-500/70 drop-shadow-[0_1px_2px_rgba(8,8,10,0.95)]">
          <span>BUILD · CSE &apos;27</span>
        </div>
      </div>
    </div>
  );
}
