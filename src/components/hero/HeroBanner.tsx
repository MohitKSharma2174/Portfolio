"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { emitMotionEvent, subscribeMotionEvent } from "@/lib/motionEvents";
import { WarriorSprite, type WarriorFacing, type WarriorId } from "./WarriorSprites";
import {
  clampWarriorFloorPos,
  getCharSizePx,
  WarriorBuddy,
  type AmbushOverlayState,
  type BannerActionSignal,
} from "./WarriorBuddy";

interface HeroBannerProps {
  activeWarrior: WarriorId;
  onWarriorChange: (next: WarriorId) => void;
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

interface CanvasProjectile {
  kind: "bullet" | "slash";
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  ageMs: number;
  maxAgeMs: number;
  impacted: boolean;
}

interface CanvasSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageMs: number;
  maxAgeMs: number;
  size: number;
  color: string;
  gravity: number;
}

interface CanvasDecal {
  kind: "bullet" | "slash";
  x: number;
  y: number;
  angle: number;
  ageMs: number;
  maxAgeMs: number;
}

interface FourthWallState {
  id: number;
  kind: "slash" | "shot";
  originX: number;
  originY: number;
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
      swellDuration: 48,
      cooldown: 132 + Math.floor(Math.random() * 96),
      x: pt.x,
      y: pt.y,
      vy: 0,
      alpha: 0,
    };
  });
}

export function HeroBanner({
  activeWarrior,
  onWarriorChange,
  reducedMotion,
}: HeroBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeWarriorRef = useRef<WarriorId>(activeWarrior);
  const prevWarriorRef = useRef<WarriorId>(activeWarrior);

  const [bannerSize, setBannerSize] = useState({ width: 690, height: 208 });
  const [warriorXPct, setWarriorXPct] = useState<number>(
    activeWarrior === "berserker" ? 78 : 30
  );
  const [warriorY, setWarriorY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const [dropDurationMs, setDropDurationMs] = useState(220);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [bannerAction, setBannerAction] = useState<BannerActionSignal | null>(
    null
  );
  const [fourthWall, setFourthWall] = useState<FourthWallState | null>(null);
  const [bannerShake, setBannerShake] = useState<{
    key: number;
    amp: number;
  } | null>(null);
  const [ambushState, setAmbushState] = useState<AmbushOverlayState | null>(
    null
  );
  const [flashState, setFlashState] = useState<{
    key: number;
    warrior: WarriorId;
  } | null>(null);

  const motesRef = useRef<DustMote[]>([]);
  const dropsRef = useRef<BloodDrop[]>([]);
  const smokesRef = useRef<SmokeWisp[]>([]);
  const projectilesRef = useRef<CanvasProjectile[]>([]);
  const sparksRef = useRef<CanvasSpark[]>([]);
  const decalsRef = useRef<CanvasDecal[]>([]);
  const pendingShockwavesRef = useRef<
    Array<{ x: number; y: number; radius: number; strength: number }>
  >([]);
  const shockwaveRingsRef = useRef<
    Array<{
      x: number;
      y: number;
      maxRadius: number;
      age: number;
      maxAge: number;
      color: string;
    }>
  >([]);

  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const isVisibleRef = useRef(true);
  const flashKeyRef = useRef(0);
  const actionCounterRef = useRef(0);
  const fourthWallCounterRef = useRef(0);
  const shakeCounterRef = useRef(0);

  const warriorPosRef = useRef({ xPct: 78, y: 0 });
  const isDraggingRef = useRef(false);
  const ambushRef = useRef<AmbushOverlayState | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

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

  useEffect(() => {
    warriorPosRef.current = { xPct: warriorXPct, y: warriorY };
  }, [warriorXPct, warriorY]);

  useEffect(() => {
    isDraggingRef.current = isDragging;
  }, [isDragging]);

  useEffect(() => {
    ambushRef.current = ambushState;
  }, [ambushState]);

  const pushShockwave = useCallback(
    (x: number, y: number, radius: number, strength: number, color?: string) => {
      if (reducedMotion) return;
      pendingShockwavesRef.current.push({ x, y, radius, strength });
      shockwaveRingsRef.current.push({
        x,
        y,
        maxRadius: radius * 0.48,
        age: 0,
        maxAge: 18,
        color:
          color ??
          (activeWarriorRef.current === "berserker" ? "#EF4444" : "#F59E0B"),
      });
    },
    [reducedMotion]
  );

  const spawnSparks = useCallback(
    (x: number, y: number, count: number, palette: readonly string[], speed = 5.5) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const mag = speed * (0.45 + Math.random() * 0.85);
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 0.6,
          ageMs: 0,
          maxAgeMs: 260 + Math.random() * 260,
          size: 2 + Math.round(Math.random() * 1.5),
          color: palette[i % palette.length],
          gravity: 0.14,
        });
      }
    },
    []
  );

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

  // Pointer tracking across banner (window listener avoids dead zones)
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointerRef.current = { x, y, active: true };
        setCursorPos({ x, y });
      } else if (pointerRef.current.active) {
        pointerRef.current.active = false;
        setCursorPos(null);
      }
    };

    const handlePointerLeaveWindow = () => {
      if (pointerRef.current.active) {
        pointerRef.current.active = false;
        setCursorPos(null);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handlePointerLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeaveWindow);
    };
  }, []);

  // DPR-scaled 60fps HTML5 canvas particle, sightline, projectile & decal simulation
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
      setBannerSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );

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

    const unsubscribeShockwave = subscribeMotionEvent((type, payload) => {
      if (
        type !== "warrior-shockwave" ||
        reducedMotion ||
        typeof payload?.x !== "number" ||
        typeof payload?.y !== "number"
      ) {
        return;
      }
      pushShockwave(
        payload.x,
        payload.y,
        payload.radius ?? 170,
        payload.strength ?? 7.5
      );
    });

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
        unsubscribeShockwave();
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
      const charSize = getCharSizePx(width);

      ctx.clearRect(0, 0, width, height);

      // Apply pending radial shockwave bursts to nearby dust motes
      if (pendingShockwavesRef.current.length > 0) {
        for (const sw of pendingShockwavesRef.current) {
          const rSq = sw.radius * sw.radius;
          for (const m of motesRef.current) {
            const dx = m.x - sw.x;
            const dy = m.y - sw.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < rSq) {
              const dist = Math.max(4, Math.sqrt(distSq));
              const falloff = 1 - dist / sw.radius;
              m.vx += (dx / dist) * sw.strength * falloff;
              m.vy += (dy / dist) * sw.strength * falloff - 0.55 * falloff;
            }
          }
        }
        pendingShockwavesRef.current.length = 0;
      }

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

      // B1. Berserker Mode: dripping blood drops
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

      // B2. Gunslinger Mode: barrel-heat smoke wisps
      if (warrior === "gunslinger") {
        const barrel = projectBannerPoint(
          REVOLVER_BARREL_ANCHOR[0],
          REVOLVER_BARREL_ANCHOR[1],
          width,
          height,
          "gunslinger"
        );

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
            maxAge: 130 + Math.random() * 35,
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

      // C. Persistent fading bullet/slash decals (3.5s fade)
      for (let i = decalsRef.current.length - 1; i >= 0; i--) {
        const decal = decalsRef.current[i];
        decal.ageMs += dtMs;
        if (decal.ageMs >= decal.maxAgeMs) {
          decalsRef.current.splice(i, 1);
          continue;
        }
        const life = 1 - decal.ageMs / decal.maxAgeMs;
        ctx.save();
        ctx.translate(decal.x, decal.y);
        if (decal.kind === "bullet") {
          ctx.globalAlpha = life * 0.85;
          ctx.fillStyle = "#09090B";
          ctx.beginPath();
          ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = life * 0.72;
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
          ctx.stroke();

          for (let r = 0; r < 5; r++) {
            const a = decal.angle + (r * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
            ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
            ctx.stroke();
          }
        } else {
          ctx.rotate(decal.angle);
          ctx.globalAlpha = life * 0.88;
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-26, 0);
          ctx.lineTo(26, 0);
          ctx.stroke();

          ctx.globalAlpha = life * 0.75;
          ctx.strokeStyle = "#E2E8F0";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-20, -0.5);
          ctx.lineTo(20, -0.5);
          ctx.stroke();
        }
        ctx.restore();
      }

      // D. Real-time cursor sightline & reticle (Gunslinger amber laser / Berserker crimson sight)
      const ambush = ambushRef.current;
      if (pointer.active && !isDraggingRef.current && !ambush) {
        const clamped = clampWarriorFloorPos(
          (warriorPosRef.current.xPct / 100) * width,
          warriorPosRef.current.y,
          width,
          height
        );
        const distFromChar = Math.hypot(
          pointer.x - clamped.centerPx,
          pointer.y - (height - charSize * 0.5)
        );
        if (distFromChar > charSize * 0.35) {
          const sx =
            clamped.centerPx +
            (pointer.x >= clamped.centerPx ? charSize * 0.24 : -charSize * 0.24);
          const sy = height - charSize * 0.46 + clamped.y;

          ctx.save();
          if (warrior === "gunslinger") {
            ctx.globalAlpha = 0.34;
            ctx.strokeStyle = "#F59E0B";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();

            ctx.globalAlpha = 0.85;
            ctx.fillStyle = "#FEF3C7";
            ctx.fillRect(Math.round(pointer.x) - 1, Math.round(pointer.y) - 1, 3, 3);
            ctx.strokeStyle = "#F59E0B";
            ctx.beginPath();
            ctx.arc(pointer.x, pointer.y, 6, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.globalAlpha = 0.28;
            ctx.strokeStyle = "#EF4444";
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.globalAlpha = 0.78;
            ctx.fillStyle = "#EF4444";
            ctx.fillRect(Math.round(pointer.x) - 1, Math.round(pointer.y) - 1, 3, 3);
          }
          ctx.restore();
        }
      }

      // E. Ambush Phase 1 laser / guillotine shadow telegraph
      if (ambush && ambush.phase === 1) {
        const targetX = clampWarriorFloorPos(
          (ambush.targetXPct / 100) * width,
          0,
          width,
          height
        ).centerPx;
        const headY = height - charSize * 0.65;
        ctx.save();
        if (ambush.to === "gunslinger") {
          const startX = (ambush.attackerXPct / 100) * width;
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(startX, 12);
          ctx.lineTo(targetX, headY);
          ctx.stroke();

          ctx.fillStyle = "#FEF3C7";
          ctx.beginPath();
          ctx.arc(targetX, headY, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = "#DC2626";
          ctx.fillRect(targetX - 2, 0, 4, headY - 8);
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.ellipse(targetX, height - 4, 34, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // F. High-velocity bullet tracers & crescent blade waves
      for (let i = projectilesRef.current.length - 1; i >= 0; i--) {
        const proj = projectilesRef.current[i];
        proj.ageMs += dtMs;
        const t = Math.min(1, proj.ageMs / proj.maxAgeMs);

        const curX = proj.startX + (proj.targetX - proj.startX) * t;
        const curY = proj.startY + (proj.targetY - proj.startY) * t;

        ctx.save();
        if (proj.kind === "bullet") {
          const tailT = Math.max(0, t - 0.35);
          const tailX = proj.startX + (proj.targetX - proj.startX) * tailT;
          const tailY = proj.startY + (proj.targetY - proj.startY) * tailT;
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          ctx.fillStyle = "#FEF3C7";
          ctx.fillRect(Math.round(curX) - 1, Math.round(curY) - 1, 3, 3);
        } else {
          const angle = Math.atan2(
            proj.targetY - proj.startY,
            proj.targetX - proj.startX
          );
          ctx.translate(curX, curY);
          ctx.rotate(angle);
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(-8, 0, 22, -0.75, 0.75);
          ctx.stroke();

          ctx.strokeStyle = "#E2E8F0";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(-7, 0, 22, -0.6, 0.6);
          ctx.stroke();
        }
        ctx.restore();

        if (t >= 1 && !proj.impacted) {
          proj.impacted = true;
          const angle = Math.atan2(
            proj.targetY - proj.startY,
            proj.targetX - proj.startX
          );
          if (proj.kind === "bullet") {
            spawnSparks(proj.targetX, proj.targetY, 14, GUNSLINGER_PALETTE, 5.2);
            decalsRef.current.push({
              kind: "bullet",
              x: proj.targetX,
              y: proj.targetY,
              angle: Math.random() * Math.PI,
              ageMs: 0,
              maxAgeMs: 3500,
            });
            pushShockwave(proj.targetX, proj.targetY, 145, 7.0, "#F59E0B");
          } else {
            spawnSparks(
              proj.targetX,
              proj.targetY,
              16,
              ["#EF4444", "#DC2626", "#E2E8F0"],
              6.0
            );
            decalsRef.current.push({
              kind: "slash",
              x: proj.targetX,
              y: proj.targetY,
              angle: angle + (Math.random() > 0.5 ? 0.55 : -0.55),
              ageMs: 0,
              maxAgeMs: 3500,
            });
            pushShockwave(proj.targetX, proj.targetY, 175, 8.5, "#EF4444");
          }
          projectilesRef.current.splice(i, 1);
        }
      }

      // G. Impact & disintegration sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const sp = sparksRef.current[i];
        sp.ageMs += dtMs;
        if (sp.ageMs >= sp.maxAgeMs) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        sp.vy += sp.gravity * step;
        sp.vx *= Math.pow(0.94, step);
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;

        ctx.globalAlpha = 1 - sp.ageMs / sp.maxAgeMs;
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
      }

      // H. Faint radial shockwave rings
      for (let i = shockwaveRingsRef.current.length - 1; i >= 0; i--) {
        const ring = shockwaveRingsRef.current[i];
        ring.age += step;
        if (ring.age >= ring.maxAge) {
          shockwaveRingsRef.current.splice(i, 1);
          continue;
        }
        const t = ring.age / ring.maxAge;
        const r = 8 + (ring.maxRadius - 8) * (1 - Math.pow(1 - t, 2));
        ctx.globalAlpha = (1 - t) * 0.42;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      unsubscribeShockwave();
      resizeObserver.disconnect();
      io.disconnect();
    };
  }, [pushShockwave, reducedMotion, spawnSparks]);

  // Drag handlers from WarriorBuddy
  const handleDragStart = useCallback(() => {
    setIsDragging(true);
    setIsDropping(false);
  }, []);

  const handleDragMove = useCallback((nextCenterPx: number, nextY: number) => {
    const w = sizeRef.current.width || 690;
    const h = sizeRef.current.height || 208;
    const clamped = clampWarriorFloorPos(nextCenterPx, nextY, w, h);
    setWarriorXPct(clamped.xPct);
    setWarriorY(clamped.y);
  }, []);

  const handleDragEnd = useCallback(
    (releaseCenterPx: number, releaseY: number) => {
      const w = sizeRef.current.width || 690;
      const h = sizeRef.current.height || 208;
      const clamped = clampWarriorFloorPos(releaseCenterPx, releaseY, w, h);
      const liftDist = Math.abs(clamped.y);
      const duration = Math.round(Math.min(280, Math.max(180, 180 + liftDist * 1.1)));

      setIsDragging(false);
      setDropDurationMs(duration);
      setIsDropping(true);
      setWarriorXPct(clamped.xPct);

      requestAnimationFrame(() => {
        setWarriorY(0);
      });

      scheduleTimer(() => {
        setIsDropping(false);
        emitMotionEvent("warrior-drop", { label: activeWarriorRef.current });
        pushShockwave(clamped.centerPx, h - 6, 140, 6.2);
        spawnSparks(
          clamped.centerPx,
          h - 4,
          10,
          activeWarriorRef.current === "berserker"
            ? BERSERKER_PALETTE
            : GUNSLINGER_PALETTE,
          3.4
        );
      }, duration);
    },
    [pushShockwave, scheduleTimer, spawnSparks]
  );

  // Empty-banner click -> shoot or slash exact (targetX, targetY)
  const handleBannerClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (ambushState || isDragging) return;
    const targetEl = e.target;
    if (
      targetEl instanceof Element &&
      targetEl.closest('[data-warrior-buddy="true"]')
    ) {
      return;
    }

    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const targetX = e.clientX - rect.left;
    const targetY = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;
    const charSize = getCharSizePx(w);

    const clamped = clampWarriorFloorPos(
      (warriorXPct / 100) * w,
      warriorY,
      w,
      h
    );
    const facing: WarriorFacing = targetX >= clamped.centerPx ? "right" : "left";
    const originX = clamped.centerPx + (facing === "right" ? charSize * 0.25 : -charSize * 0.25);
    const originY = h - charSize * 0.46 + clamped.y;

    actionCounterRef.current += 1;
    const id = actionCounterRef.current;

    if (activeWarrior === "gunslinger") {
      emitMotionEvent("warrior-banner-shoot", { label: "banner-shoot" });
      setBannerAction({ id, kind: "shoot", targetX, targetY, facing });
      if (!reducedMotion) {
        projectilesRef.current.push({
          kind: "bullet",
          startX: originX,
          startY: originY,
          targetX,
          targetY,
          ageMs: 0,
          maxAgeMs: 110,
          impacted: false,
        });
      }
      return;
    }

    // Berserker: slash wave, or dash directly along floor if clicked low
    emitMotionEvent("warrior-banner-slash", { label: "banner-slash" });
    if (targetY > h * 0.65) {
      const dashClamped = clampWarriorFloorPos(targetX, 0, w, h);
      setWarriorXPct(dashClamped.xPct);
    }
    setBannerAction({ id, kind: "slash", targetX, targetY, facing });
    if (!reducedMotion) {
      projectilesRef.current.push({
        kind: "slash",
        startX: originX,
        startY: originY,
        targetX,
        targetY,
        ageMs: 0,
        maxAgeMs: 120,
        impacted: false,
      });
    }
  };

  // Clicks 1 & 2 on character -> banner-contained fourth-wall strike
  const handleFourthWallAttack = useCallback(
    (kind: "slash" | "shot", originX: number, originY: number) => {
      fourthWallCounterRef.current += 1;
      const id = fourthWallCounterRef.current;
      setFourthWall({ id, kind, originX, originY });

      if (!reducedMotion) {
        shakeCounterRef.current += 1;
        setBannerShake({ key: shakeCounterRef.current, amp: 4 });
        pushShockwave(
          originX,
          originY,
          210,
          9.0,
          kind === "slash" ? "#EF4444" : "#F59E0B"
        );
      }

      scheduleTimer(() => {
        setFourthWall((cur) => (cur?.id === id ? null : cur));
      }, kind === "slash" ? 1600 : 1800);
    },
    [pushShockwave, reducedMotion, scheduleTimer]
  );

  // Click 3 on character -> 1.35s dramatic ambush elimination swap
  const handleStartAmbushSwap = useCallback(
    (from: WarriorId, to: WarriorId, currentXPct: number) => {
      const w = sizeRef.current.width || 690;
      const h = sizeRef.current.height || 208;
      const charSize = getCharSizePx(w);
      const clampedTarget = clampWarriorFloorPos((currentXPct / 100) * w, 0, w, h);

      const attackerXPct =
        to === "gunslinger" ? (clampedTarget.xPct > 55 ? 24 : 78) : clampedTarget.xPct;
      const attackerCenterX = (attackerXPct / 100) * w;
      const facingToTarget: WarriorFacing =
        attackerCenterX <= clampedTarget.centerPx ? "right" : "left";

      setAmbushState({
        from,
        to,
        phase: 1,
        targetXPct: clampedTarget.xPct,
        attackerXPct,
        facingToTarget,
      });

      // Phase 2 (260ms): Incoming warrior drops in and strikes!
      scheduleTimer(() => {
        emitMotionEvent("warrior-ambush-kill", { label: `${from}->${to}` });
        setAmbushState((prev) => (prev ? { ...prev, phase: 2 } : null));

        if (!reducedMotion && to === "gunslinger") {
          projectilesRef.current.push({
            kind: "bullet",
            startX: attackerCenterX,
            startY: h * 0.42,
            targetX: clampedTarget.centerPx,
            targetY: h - charSize * 0.52,
            ageMs: 0,
            maxAgeMs: 140,
            impacted: false,
          });
        }
      }, 260);

      // Phase 3 (560ms): Outgoing warrior flashes, disintegrates, banner rattles
      scheduleTimer(() => {
        setAmbushState((prev) => (prev ? { ...prev, phase: 3 } : null));
        if (!reducedMotion) {
          const hitY = h - charSize * 0.52;
          if (to === "berserker") {
            shakeCounterRef.current += 1;
            setBannerShake({ key: shakeCounterRef.current, amp: 5 });
            pushShockwave(clampedTarget.centerPx, h - 10, 260, 11.5, "#EF4444");
            spawnSparks(
              clampedTarget.centerPx,
              hitY,
              26,
              ["#A1A1AA", "#E4E4E7", "#F59E0B", "#18181B"],
              7.2
            );
          } else {
            pushShockwave(clampedTarget.centerPx, hitY, 220, 9.5, "#F59E0B");
            spawnSparks(
              clampedTarget.centerPx,
              hitY,
              26,
              ["#EF4444", "#DC2626", "#F59E0B", "#52525B"],
              6.6
            );
          }
        }
      }, 560);

      // Phase 4 (980ms): Winner takes over & lands at target spot
      scheduleTimer(() => {
        setWarriorXPct(clampedTarget.xPct);
        setWarriorY(0);
        onWarriorChange(to);
        setAmbushState((prev) => (prev ? { ...prev, phase: 4 } : null));
      }, 980);

      // End (1350ms): Unlock input cleanly
      scheduleTimer(() => {
        setAmbushState(null);
      }, 1350);
    },
    [onWarriorChange, pushShockwave, reducedMotion, scheduleTimer, spawnSparks]
  );

  const isBerserker = activeWarrior === "berserker";
  const bannerW = bannerSize.width || 690;
  const charSize = getCharSizePx(bannerW);
  const attackerLeftPx = ambushState
    ? clampWarriorFloorPos((ambushState.attackerXPct / 100) * bannerW, 0, bannerW, bannerSize.height || 208).leftPx
    : 0;

  return (
    <motion.div
      ref={containerRef}
      data-hero-banner="true"
      data-banner-warrior={activeWarrior}
      data-ambush-phase={ambushState?.phase ?? "none"}
      onClick={handleBannerClick}
      animate={
        bannerShake && !reducedMotion
          ? {
              x: [
                0,
                -bannerShake.amp,
                bannerShake.amp,
                -bannerShake.amp * 0.6,
                bannerShake.amp * 0.5,
                0,
              ],
              y: [
                0,
                bannerShake.amp * 0.7,
                -bannerShake.amp * 0.7,
                bannerShake.amp * 0.4,
                0,
              ],
            }
          : { x: 0, y: 0 }
      }
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative h-44 sm:h-52 rounded-xl overflow-hidden border border-white/[0.08] bg-[#08080A] cursor-crosshair"
    >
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

      {/* 60fps Interactive Dust / Blood-Drip / Smoke / Sightline / Decal Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-banner-canvas="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      />

      {/* Subtle Corner Blueprint Coordinate HUD */}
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

      {/* Incoming Ambush Attacker Sprite (Phases 2 & 3 of Click 3 Ambush Sequence) */}
      {ambushState && (ambushState.phase === 2 || ambushState.phase === 3) ? (
        <motion.div
          aria-hidden="true"
          data-ambush-attacker={ambushState.to}
          initial={
            ambushState.to === "gunslinger"
              ? { y: -110, opacity: 0.4 }
              : { y: -135, opacity: 0.6 }
          }
          animate={
            ambushState.to === "gunslinger"
              ? { y: -14, opacity: 1 }
              : { y: 0, opacity: 1 }
          }
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{
            left: `${attackerLeftPx}px`,
            bottom: "0px",
            width: `${charSize}px`,
            height: `${charSize}px`,
          }}
          className="pointer-events-none absolute z-20"
        >
          <WarriorSprite
            warrior={ambushState.to}
            stance={ambushState.to === "gunslinger" ? "shotgun" : "guillotine"}
            facing={ambushState.facingToTarget}
            idleFrame={1}
            glintStep={0}
            dripStep={0}
            smokePhase={0}
            shotFlashIdx={1}
            reducedMotion={reducedMotion}
            className="w-[96px] h-[96px] sm:w-[132px] sm:h-[132px]"
          />
        </motion.div>
      ) : null}

      {/* Interactive Pixel Warrior Buddy resting flush on the banner floor (z-20) */}
      <WarriorBuddy
        activeWarrior={activeWarrior}
        warriorXPct={warriorXPct}
        warriorY={warriorY}
        isDragging={isDragging}
        isDropping={isDropping}
        dropDurationMs={dropDurationMs}
        bannerSize={bannerSize}
        cursorPos={cursorPos}
        bannerAction={bannerAction}
        ambushState={ambushState}
        reducedMotion={reducedMotion}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onFourthWallAttack={handleFourthWallAttack}
        onStartAmbushSwap={handleStartAmbushSwap}
      />

      {/* STRICTLY BANNER-CONTAINED Fourth-Wall Slash / Bullet-Hole Overlay (z-30) */}
      <div
        aria-hidden="true"
        data-fourthwall-overlay={fourthWall?.kind ?? "none"}
        className="pointer-events-none absolute inset-0 overflow-hidden z-30"
      >
        <AnimatePresence>
          {fourthWall?.kind === "slash" ? (
            <motion.div
              key={`fw-slash-${fourthWall.id}`}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.6, ease: "easeOut" }}
              className="absolute inset-0"
            >
              {/* 140ms blade flash */}
              <motion.div
                initial={{ opacity: 0.75 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="absolute inset-0 bg-gradient-to-tr from-red-600/35 via-white/25 to-red-600/35"
              />
              {/* Cracked-glass diagonal crimson slash scar */}
              <svg
                viewBox="0 0 690 208"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full"
              >
                <motion.path
                  d="M 95 192 L 325 108 L 595 16"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.14, ease: "easeOut" }}
                  style={{ filter: "drop-shadow(0 0 8px rgba(239,68,68,0.9))" }}
                />
                <motion.path
                  d="M 105 188 L 325 108 L 585 20"
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.12, ease: "easeOut" }}
                />
                {/* Glass fracture branches */}
                <path
                  d="M 225 144 L 196 118 M 225 144 L 246 174 M 345 101 L 316 64 M 345 101 L 382 126 M 472 58 L 448 24 M 472 58 L 508 74"
                  fill="none"
                  stroke="rgba(226,232,240,0.65)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>
          ) : null}

          {fourthWall?.kind === "shot" ? (
            <motion.div
              key={`fw-shot-${fourthWall.id}`}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.8, ease: "easeOut" }}
              className="absolute inset-0"
            >
              {/* 140ms interior muzzle flash */}
              <motion.div
                initial={{ opacity: 0.65 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="absolute inset-0 bg-gradient-to-br from-amber-300/35 via-amber-500/20 to-transparent"
              />
              {/* Radial spiderweb cracked-glass bullet-hole decal */}
              <svg
                viewBox={`0 0 ${bannerSize.width || 690} ${bannerSize.height || 208}`}
                className="absolute inset-0 w-full h-full"
              >
                <g
                  transform={`translate(${Math.round(fourthWall.originX)}, ${Math.round(
                    Math.max(46, Math.min((bannerSize.height || 208) - 46, fourthWall.originY - 12))
                  )})`}
                >
                  <circle cx="0" cy="0" r="7" fill="#09090B" stroke="#F59E0B" strokeWidth="2" />
                  <circle cx="0" cy="0" r="14" fill="none" stroke="rgba(254,243,199,0.55)" strokeWidth="1" />
                  <circle cx="0" cy="0" r="26" fill="none" stroke="rgba(226,232,240,0.35)" strokeWidth="0.9" strokeDasharray="5 4" />
                  <path
                    d="M 0 -7 L -6 -42 M 6 -4 L 38 -32 M 7 1 L 48 8 M 4 6 L 26 40 M -2 7 L -18 44 M -7 2 L -44 12 M -6 -3 L -38 -24"
                    fill="none"
                    stroke="rgba(226,232,240,0.78)"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
