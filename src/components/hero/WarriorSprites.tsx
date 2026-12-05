"use client";

import { motion } from "framer-motion";

export type WarriorId = "berserker" | "gunslinger";
export type WarriorFacing = "left" | "right";

export type WarriorStance =
  | "idle"
  | "hover"
  | "cleave"
  | "revolver"
  | "shotgun"
  | "sleep"
  | "drag"
  | "aim"
  | "fourthwall"
  | "guillotine";

export interface WarriorMeta {
  id: WarriorId;
  label: string;
  indexLabel: string;
  indexNum: 1 | 2;
  accent: "crimson" | "amber";
}

export const WARRIOR_ORDER: readonly WarriorId[] = ["berserker", "gunslinger"];

export const WARRIOR_META: Record<WarriorId, WarriorMeta> = {
  berserker: {
    id: "berserker",
    label: "BERSERKER",
    indexLabel: "1/2",
    indexNum: 1,
    accent: "crimson",
  },
  gunslinger: {
    id: "gunslinger",
    label: "GUNSLINGER",
    indexLabel: "2/2",
    indexNum: 2,
    accent: "amber",
  },
};

type Px = readonly [x: number, y: number, w: number, h: number, fill: string];

function PixelLayer({ rects }: { rects: readonly Px[] }) {
  return (
    <>
      {rects.map(([x, y, w, h, fill], idx) => (
        <rect key={idx} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </>
  );
}

const C = {
  black: "#09090B",
  ink: "#18181B",
  ironDark: "#27272A",
  ironMid: "#3F3F46",
  ironLight: "#52525B",
  steel: "#71717A",
  silver: "#94A3B8",
  chrome: "#CBD5E1",
  white: "#F4F4F5",
  cloth: "#E4E4E7",
  crimsonDeep: "#7F1D1D",
  crimsonDark: "#991B1B",
  crimsonMid: "#B91C1C",
  crimson: "#DC2626",
  crimsonBright: "#EF4444",
  amberDim: "#92400E",
  amberMid: "#D97706",
  amber: "#F59E0B",
  amberHot: "#FEF3C7",
  orange: "#EA580C",
  woodDark: "#78350F",
  wood: "#92400E",
  woodLight: "#B45309",
  smokeLight: "#E4E4E7",
  smokeMid: "#A1A1AA",
  smokeDark: "#71717A",
} as const;

export interface WarriorSpriteProps {
  warrior: WarriorId;
  stance: WarriorStance;
  facing?: WarriorFacing;
  aimAngleDeg?: number;
  isHitFlash?: boolean;
  idleFrame: 0 | 1 | 2 | 3;
  glintStep: number;
  dripStep: number;
  smokePhase: number;
  shotFlashIdx: number;
  reducedMotion: boolean;
  className?: string;
}

function BerserkerSvg({
  stance,
  aimAngleDeg = 0,
  idleFrame,
  glintStep,
  dripStep,
  reducedMotion,
}: Omit<
  WarriorSpriteProps,
  "warrior" | "facing" | "isHitFlash" | "smokePhase" | "shotFlashIdx" | "className"
>) {
  const isHover = stance === "hover";
  const isAim = stance === "aim";
  const isCleave = stance === "cleave" || stance === "fourthwall";
  const isGuillotine = stance === "guillotine";
  const isDrag = stance === "drag";
  const isSleep = stance === "sleep";

  const breatheY =
    !isHover &&
    !isAim &&
    !isCleave &&
    !isGuillotine &&
    !isDrag &&
    !isSleep &&
    (idleFrame === 1 || idleFrame === 2)
      ? 1
      : 0;
  const crouchY = isHover || isAim ? 2 : 0;
  const bodyY = breatheY + crouchY;
  const lungeX = isCleave ? 3 : 0;

  const capeSkew = reducedMotion
    ? 0
    : isDrag
      ? -10
      : isGuillotine
        ? -12
        : isHover || isAim
          ? [-6, 2, 7, -3][idleFrame]
          : isSleep
            ? [-1, 0, 1, 0][idleFrame]
            : [-2, 1, 4, -1][idleFrame];

  const eyeColor = isSleep
    ? C.amberDim
    : isHover || isAim || isCleave || isGuillotine
      ? C.amberHot
      : C.amber;

  // 4-frame fluttering multi-layered tattered crimson cape (48x48 grid)
  const capeFrames: readonly (readonly Px[])[] = [
    [
      [12, 23, 6, 5, C.crimsonDeep],
      [7, 24, 7, 7, C.crimsonMid],
      [4, 27, 6, 7, C.crimsonBright],
      [3, 31, 5, 7, C.crimson],
      [6, 35, 7, 5, C.crimsonMid],
      [3, 37, 4, 4, C.crimsonDeep],
      [8, 39, 5, 4, C.crimson],
      [11, 41, 4, 3, C.crimsonDeep],
      [13, 29, 4, 12, C.crimsonDeep],
      [5, 29, 3, 5, C.crimsonBright],
    ],
    [
      [12, 23, 6, 5, C.crimsonDeep],
      [6, 24, 8, 7, C.crimsonMid],
      [3, 27, 6, 6, C.crimsonBright],
      [2, 31, 5, 6, C.crimson],
      [5, 36, 7, 5, C.crimsonMid],
      [2, 38, 4, 4, C.crimsonDeep],
      [7, 40, 5, 3, C.crimson],
      [11, 41, 5, 3, C.crimsonDeep],
      [13, 29, 4, 11, C.crimsonDeep],
      [4, 28, 3, 4, C.crimsonBright],
    ],
    [
      [12, 23, 6, 5, C.crimsonDeep],
      [8, 24, 7, 7, C.crimsonMid],
      [5, 27, 6, 7, C.crimsonBright],
      [4, 32, 5, 6, C.crimson],
      [7, 35, 7, 5, C.crimsonMid],
      [4, 38, 4, 4, C.crimsonDeep],
      [9, 39, 5, 4, C.crimson],
      [12, 41, 4, 3, C.crimsonDeep],
      [13, 29, 4, 12, C.crimsonDeep],
      [6, 29, 3, 5, C.crimsonBright],
    ],
    [
      [12, 23, 6, 5, C.crimsonDeep],
      [7, 25, 7, 6, C.crimsonMid],
      [4, 28, 5, 7, C.crimsonBright],
      [3, 33, 5, 6, C.crimson],
      [6, 36, 7, 5, C.crimsonMid],
      [3, 39, 4, 3, C.crimsonDeep],
      [8, 40, 5, 3, C.crimson],
      [11, 41, 4, 3, C.crimsonDeep],
      [13, 29, 4, 11, C.crimsonDeep],
      [5, 30, 3, 4, C.crimsonBright],
    ],
  ];

  // Heavy tank greaves & sabaton boots grounded flush at y=48
  const legsBoots: readonly Px[] = [
    // Left (back) leg & boot
    [16, 35, 5, 5, C.ink],
    [16, 37, 5, 3, C.ironDark],
    [16, 38, 4, 1, C.ironLight],
    [15, 40, 5, 4, C.ironDark],
    [15, 40, 1, 4, C.ironMid],
    [14, 44, 7, 3, C.ink],
    [14, 44, 6, 1, C.ironMid],
    [15, 45, 4, 1, C.ironDark],
    [14, 47, 8, 1, C.black],
    // Right (front) leg & boot
    [27, 35, 5, 5, C.ink],
    [27, 37, 5, 3, C.ironDark],
    [28, 38, 4, 1, C.ironLight],
    [27, 40, 5, 4, C.ironDark],
    [31, 40, 1, 4, C.ironLight],
    [27, 44, 7, 3, C.ink],
    [27, 44, 6, 1, C.ironMid],
    [28, 45, 4, 1, C.ironDark],
    [27, 47, 8, 1, C.black],
  ];

  // Broad layered dark-iron chest plate + oversized spiked shoulder pauldrons
  const torsoArmor: readonly Px[] = [
    // Left oversized spiked layered pauldron
    [11, 18, 2, 2, C.ironLight],
    [12, 17, 1, 1, C.silver],
    [10, 20, 7, 6, C.ironDark],
    [11, 20, 6, 2, C.ironLight],
    [10, 22, 6, 1, C.ironMid],
    [10, 24, 5, 1, C.ironMid],
    [10, 26, 5, 1, C.crimsonDark],

    // Right oversized spiked layered pauldron
    [34, 18, 2, 2, C.ironLight],
    [35, 17, 1, 1, C.silver],
    [30, 20, 8, 6, C.ironDark],
    [30, 20, 7, 2, C.ironLight],
    [31, 22, 7, 1, C.ironMid],
    [32, 24, 6, 1, C.ironMid],
    [32, 26, 5, 1, C.crimsonDark],

    // Broad layered dark-iron cuirass (#18181B, #27272A, #3F3F46, #52525B specular edges)
    [16, 22, 16, 11, C.ink],
    [17, 22, 6, 5, C.ironDark],
    [25, 22, 6, 5, C.ironDark],
    [18, 23, 4, 2, C.ironMid],
    [26, 23, 4, 2, C.ironMid],
    [18, 22, 4, 1, C.ironLight],
    [26, 22, 4, 1, C.ironLight],
    [23, 22, 2, 9, C.black],
    // Specular armor rivets & rib plates
    [17, 27, 1, 1, C.ironLight],
    [30, 27, 1, 1, C.ironLight],
    [19, 28, 3, 1, C.ironMid],
    [26, 28, 3, 1, C.ironMid],

    // Crimson chest harness & heavy iron waist belt
    [17, 29, 14, 2, C.crimsonDark],
    [21, 29, 6, 2, C.crimson],
    [16, 32, 16, 3, C.ironDark],
    [16, 32, 16, 1, C.ironMid],
    [21, 32, 6, 3, C.ironLight],
    [23, 33, 2, 1, C.crimsonBright],
  ];

  const armsIdle: readonly Px[] = [
    // Left heavy armored gauntlet
    [9, 27, 5, 5, C.ink],
    [10, 27, 4, 2, C.ironDark],
    [10, 29, 4, 2, C.ironMid],
    [10, 31, 3, 2, C.ironLight],
    // Right heavy gauntlet gripping diagonal greatsword behind shoulder
    [32, 26, 5, 4, C.ironDark],
    [33, 24, 4, 3, C.ironMid],
    [34, 24, 2, 1, C.ironLight],
  ];

  const armsHover: readonly Px[] = [
    // Both heavy gauntlets forward gripping hilt in combat guard
    [13, 28, 6, 4, C.ironDark],
    [19, 28, 5, 3, C.ironMid],
    [27, 27, 6, 4, C.ironMid],
    [28, 27, 3, 1, C.ironLight],
    [32, 27, 4, 3, C.ironDark],
  ];

  const armsCleave: readonly Px[] = [
    [10, 27, 5, 5, C.ironDark],
    [11, 29, 3, 2, C.ironMid],
    [31, 26, 6, 4, C.ironMid],
    [34, 27, 4, 3, C.ironLight],
  ];

  const armsSleep: readonly Px[] = [
    // Both gauntlets resting atop vertical planted sword pommel
    [14, 27, 7, 3, C.ironDark],
    [20, 24, 3, 4, C.ironMid],
    [27, 27, 7, 3, C.ironDark],
    [25, 24, 3, 4, C.ironMid],
    [21, 24, 6, 1, C.ironLight],
  ];

  // Detailed spiky dark hair + white front streak + fierce glowing amber eye
  const headLayers: readonly Px[] = [
    // High iron gorget collar
    [18, 21, 12, 2, C.ironDark],
    [19, 21, 10, 1, C.ironLight],
    // Spiky dark hair silhouette
    [18, 12, 2, 3, C.ink],
    [21, 10, 3, 4, C.black],
    [25, 11, 2, 3, C.ink],
    [28, 13, 2, 3, C.ironDark],
    [16, 14, 13, 4, C.ink],
    [17, 13, 5, 2, C.ironDark],
    [15, 15, 2, 3, C.black],
    // Distinct white front hair streak
    [25, 13, 2, 2, C.white],
    [26, 15, 2, 2, C.cloth],
    [27, 17, 2, 1, C.silver],
    // Shadowed face & fierce glowing amber eye slit
    [19, 17, 10, 4, C.black],
    [17, 18, 3, 3, C.ironDark],
    [24, 18, 5, 1, C.ironMid],
    [24, 18, 4, 1, eyeColor],
    [25, 18, 1, 1, isSleep ? C.amberDim : C.amberHot],
    [21, 20, 7, 1, C.ink],
  ];

  // Periodic metallic glint segments along diagonal idle greatsword
  const glintRects: readonly Px[] =
    glintStep === 1
      ? [[43, 7, 2, 2, C.white]]
      : glintStep === 2
        ? [[40, 10, 2, 2, C.white]]
        : glintStep === 3
          ? [[37, 13, 2, 2, C.amberHot]]
          : glintStep === 4
            ? [[34, 16, 2, 2, C.white]]
            : [];

  // Massive beveled iron greatsword (idle resting across shoulder)
  const swordIdle: readonly Px[] = [
    // White cloth-wrapped hilt + heavy notched crossguard
    [29, 25, 2, 2, C.cloth],
    [30, 23, 3, 2, C.white],
    [31, 21, 2, 2, C.cloth],
    [29, 20, 5, 2, C.ironDark],
    [30, 20, 3, 1, C.ironLight],
    // Massive beveled iron blade sweeping from shoulder to y=5
    [33, 18, 4, 3, C.ironLight],
    [35, 16, 4, 3, C.steel],
    [37, 14, 4, 3, C.ironLight],
    [39, 12, 4, 3, C.steel],
    [41, 10, 4, 3, C.silver],
    [43, 8, 3, 3, C.chrome],
    [45, 6, 2, 3, C.chrome],
    // Keen upper silver edge highlights
    [33, 17, 2, 1, C.silver],
    [35, 15, 2, 1, C.silver],
    [37, 13, 2, 1, C.chrome],
    [39, 11, 2, 1, C.chrome],
    [41, 9, 2, 1, C.white],
    [44, 6, 2, 1, C.white],
    // Dark crimson blood stains along lower blade edge
    [34, 20, 2, 1, C.crimsonDeep],
    [36, 17, 2, 2, C.crimsonDark],
    [38, 15, 2, 2, C.crimson],
    [40, 13, 2, 2, C.crimsonDark],
    [42, 11, 2, 2, C.crimsonBright],
    [44, 9, 2, 2, C.crimson],
    ...glintRects,
  ];

  // Hover crouched combat guard greatsword
  const swordHover: readonly Px[] = [
    [25, 29, 3, 2, C.cloth],
    [27, 27, 2, 4, C.ironDark],
    [28, 27, 1, 2, C.ironLight],
    [29, 25, 5, 4, C.ironLight],
    [33, 23, 5, 4, C.steel],
    [37, 21, 5, 4, C.silver],
    [41, 19, 4, 3, C.chrome],
    [44, 17, 2, 2, C.white],
    // Keen upper edge + dripping blood lower edge
    [30, 24, 3, 1, C.chrome],
    [34, 22, 3, 1, C.chrome],
    [38, 20, 3, 1, C.white],
    [31, 28, 3, 1, C.crimsonDark],
    [35, 26, 3, 1, C.crimson],
    [39, 24, 3, 1, C.crimsonBright],
    [43, 21, 2, 1, C.crimson],
  ];

  // Attack forward cleave follow-through
  const swordCleave: readonly Px[] = [
    [29, 26, 3, 2, C.cloth],
    [31, 24, 2, 6, C.ironDark],
    [33, 25, 5, 4, C.ironLight],
    [37, 26, 5, 4, C.silver],
    [41, 27, 5, 3, C.chrome],
    [45, 27, 2, 2, C.white],
    [34, 28, 4, 1, C.crimsonDark],
    [38, 29, 4, 1, C.crimson],
    [42, 29, 3, 1, C.crimsonBright],
  ];

  // Guillotine aerial vertical slam greatsword
  const swordGuillotine: readonly Px[] = [
    [30, 14, 2, 3, C.cloth],
    [28, 17, 6, 2, C.ironDark],
    [29, 19, 4, 25, C.ironLight],
    [30, 19, 2, 26, C.chrome],
    [32, 24, 1, 6, C.crimson],
    [29, 32, 1, 7, C.crimsonBright],
    [32, 39, 1, 5, C.crimsonDark],
  ];

  // Sleep stance: greatsword planted vertically straight down into floor at y=48
  const swordSleepPlanted: readonly Px[] = [
    [23, 20, 2, 2, C.steel],
    [23, 22, 2, 3, C.cloth],
    [20, 25, 8, 2, C.ironDark],
    [21, 25, 6, 1, C.ironLight],
    [22, 27, 4, 19, C.ironLight],
    [23, 27, 2, 19, C.silver],
    [23, 46, 2, 2, C.chrome],
    // Crimson blood streaks on planted blade
    [22, 30, 1, 4, C.crimson],
    [25, 34, 1, 5, C.crimsonDark],
    [22, 39, 1, 3, C.crimsonBright],
  ];

  // Animated dripping blood droplet falling from idle blade edge
  const dripRects: readonly Px[] =
    !isHover && !isAim && !isCleave && !isGuillotine && !isDrag && !isSleep && dripStep > 0
      ? (() => {
          const dropY = [0, 13, 19, 27, 36, 44][dripStep] ?? 0;
          if (!dropY) return [];
          return [[42, dropY, 1, dripStep <= 2 ? 2 : 1, C.crimsonBright]];
        })()
      : [];

  const clampedAimDeg = Math.max(-36, Math.min(28, aimAngleDeg * 0.55));
  const swordAimTransform = isAim
    ? `translate(${lungeX}, ${bodyY}) rotate(${clampedAimDeg} 26 29)`
    : `translate(${lungeX}, ${isSleep ? 0 : bodyY})`;

  return (
    <g>
      <g
        data-layer="cape"
        transform={`translate(${lungeX}, ${bodyY + (isDrag || isGuillotine ? -3 : 0)}) skewX(${capeSkew})`}
        style={{ transformOrigin: "16px 24px", transformBox: "view-box" }}
      >
        <PixelLayer rects={capeFrames[idleFrame]} />
      </g>

      <g
        data-layer="legs-boots"
        transform={`translate(${lungeX}, ${isDrag ? 1 : 0})`}
      >
        <PixelLayer rects={legsBoots} />
      </g>

      <g data-layer="torso-armor" transform={`translate(${lungeX}, ${bodyY})`}>
        <PixelLayer rects={torsoArmor} />
        {isSleep ? (
          <PixelLayer rects={armsSleep} />
        ) : isCleave || isGuillotine ? (
          <PixelLayer rects={armsCleave} />
        ) : isHover || isAim ? (
          <PixelLayer rects={armsHover} />
        ) : (
          <PixelLayer rects={armsIdle} />
        )}
      </g>

      <g
        data-layer="head"
        transform={`translate(${lungeX}, ${bodyY + (isSleep ? 2 : 0)})`}
      >
        <PixelLayer rects={headLayers} />
      </g>

      <g data-layer="weapon" transform={swordAimTransform}>
        {isSleep ? (
          <PixelLayer rects={swordSleepPlanted} />
        ) : isGuillotine ? (
          <PixelLayer rects={swordGuillotine} />
        ) : isCleave ? (
          <PixelLayer rects={swordCleave} />
        ) : isHover || isAim ? (
          <PixelLayer rects={swordHover} />
        ) : (
          <PixelLayer rects={swordIdle} />
        )}
      </g>

      <g data-layer="fx" transform={`translate(${lungeX}, ${bodyY})`}>
        <PixelLayer rects={dripRects} />
      </g>
    </g>
  );
}

function GunslingerSvg({
  stance,
  aimAngleDeg = 0,
  idleFrame,
  smokePhase,
  shotFlashIdx,
  reducedMotion,
}: Omit<
  WarriorSpriteProps,
  "warrior" | "facing" | "isHitFlash" | "glintStep" | "dripStep" | "className"
>) {
  const isHover = stance === "hover";
  const isAim = stance === "aim";
  const isRevolver = stance === "revolver" || stance === "fourthwall";
  const isShotgun = stance === "shotgun";
  const isDrag = stance === "drag";
  const isSleep = stance === "sleep";

  const breatheY =
    !isHover &&
    !isAim &&
    !isRevolver &&
    !isShotgun &&
    !isDrag &&
    !isSleep &&
    idleFrame === 2
      ? 1
      : 0;
  const kickX = isShotgun ? -2 : isRevolver && shotFlashIdx > 0 ? -1 : 0;
  const sleepLeanX = isSleep ? -1 : 0;

  // Prominent back-slung long double-barrel shotgun (hidden when unslung for Click 2 blast)
  const backShotgun: readonly Px[] = isShotgun
    ? []
    : [
        // Twin parallel steel barrels rising boldly behind left shoulder
        [7, 9, 2, 2, C.chrome],
        [8, 10, 2, 2, C.chrome],
        [9, 12, 2, 2, C.silver],
        [10, 14, 2, 2, C.chrome],
        [11, 16, 2, 2, C.silver],
        [12, 18, 2, 2, C.ironLight],
        [13, 20, 2, 3, C.steel],
        // Distinct second parallel barrel separated by dark shadow line
        [9, 9, 1, 2, C.silver],
        [10, 11, 1, 2, C.silver],
        [11, 13, 2, 2, C.ironLight],
        [13, 15, 2, 2, C.steel],
        [14, 17, 2, 2, C.ironMid],
        // Front barrel clamp
        [9, 12, 3, 1, C.ironDark],
        // Prominent walnut wooden stock & grip extending behind lower right hip
        [29, 33, 2, 2, C.wood],
        [30, 35, 3, 2, C.woodLight],
        [32, 37, 3, 2, C.wood],
        [34, 39, 2, 2, C.woodDark],
        [35, 40, 2, 2, C.ironDark],
      ];

  // High-collar dark duster coat swaying gently at bottom hem (48x48 grid)
  const coatFrames: readonly (readonly Px[])[] = [
    [
      [15, 25, 17, 11, C.ink],
      [13, 32, 5, 8, C.ironDark],
      [11, 36, 4, 4, C.ironMid],
      [12, 39, 3, 1, C.ironLight],
      [29, 32, 4, 8, C.ironDark],
      [32, 35, 2, 4, C.ironMid],
    ],
    [
      [15, 25, 17, 11, C.ink],
      [13, 32, 4, 8, C.ironDark],
      [10, 35, 4, 4, C.ironMid],
      [11, 38, 3, 1, C.ironLight],
      [29, 32, 5, 8, C.ironDark],
      [33, 36, 2, 3, C.ironMid],
    ],
    [
      [15, 25, 17, 11, C.ink],
      [14, 32, 4, 9, C.ironDark],
      [12, 37, 4, 3, C.ironMid],
      [13, 39, 3, 1, C.ironLight],
      [29, 32, 4, 8, C.ironDark],
      [32, 36, 2, 3, C.ironMid],
    ],
    [
      [15, 25, 17, 11, C.ink],
      [13, 32, 5, 8, C.ironDark],
      [11, 35, 3, 4, C.ironMid],
      [12, 38, 2, 1, C.ironLight],
      [29, 32, 4, 9, C.ironDark],
      [32, 37, 2, 3, C.ironMid],
    ],
  ];

  // Boots + distinct silver pixel spurs grounded cleanly at y=48
  const legsBoots: readonly Px[] = [
    [17, 36, 5, 6, C.ink],
    [16, 41, 6, 6, C.ironDark],
    [16, 41, 6, 1, C.ironMid],
    [17, 43, 4, 2, C.ink],
    [16, 47, 7, 1, C.black],
    [14, 45, 2, 1, C.chrome], // Left silver spur
    [14, 46, 1, 1, C.silver],
    [26, 36, 5, 6, C.ink],
    [26, 41, 6, 6, C.ironDark],
    [26, 41, 6, 1, C.ironMid],
    [27, 43, 4, 2, C.ink],
    [26, 47, 7, 1, C.black],
    [24, 45, 2, 1, C.chrome], // Right silver spur
    [24, 46, 1, 1, C.silver],
  ];

  // High-collar dark duster torso + leather chest bandolier + brass belt buckle
  const torsoBandolier: readonly Px[] = [
    // High upturned duster collar
    [17, 21, 14, 3, C.ironDark],
    [16, 22, 2, 3, C.ironMid],
    [30, 22, 2, 3, C.ironMid],
    [18, 21, 12, 1, C.ironLight],
    // Duster shoulders & layered lapel
    [14, 24, 19, 10, C.ink],
    [15, 24, 17, 2, C.ironDark],
    [16, 25, 3, 5, C.ironMid],
    [28, 25, 3, 5, C.ironMid],
    // Leather chest bandolier
    [17, 24, 3, 2, C.wood],
    [19, 25, 3, 2, C.woodLight],
    [21, 27, 3, 2, C.wood],
    [24, 28, 3, 2, C.woodLight],
    [26, 30, 3, 2, C.wood],
    // Brass cartridges on bandolier
    [18, 24, 1, 2, C.amber],
    [20, 25, 1, 2, C.amberHot],
    [22, 27, 1, 2, C.amber],
    [25, 28, 1, 2, C.amberHot],
    [27, 30, 1, 2, C.amber],
    // Gunbelt & prominent brass belt buckle
    [16, 33, 16, 2, C.woodDark],
    [17, 33, 14, 1, C.wood],
    [22, 32, 4, 3, C.amberMid],
    [23, 33, 2, 1, C.amberHot],
  ];

  const armsIdle: readonly Px[] = [
    [13, 25, 3, 7, C.ink],
    [13, 30, 3, 3, C.ironMid],
    [30, 25, 3, 7, C.ink],
    [30, 30, 3, 3, C.ironMid],
  ];

  const armsHoverSpin: readonly Px[] = [
    [13, 25, 3, 7, C.ink],
    [13, 30, 2, 2, C.ironMid],
    [30, 25, 5, 3, C.ironDark],
    [33, 26, 3, 2, C.ironMid],
  ];

  const armsRevolverFan: readonly Px[] = [
    [17, 26, 7, 2, C.ironDark],
    [23, 25, 5, 2, C.ironMid],
    [28, 26, 4, 2, C.ironDark],
  ];

  const armsShotgun: readonly Px[] = [
    [17, 27, 5, 3, C.ironDark],
    [26, 27, 6, 3, C.ironMid],
  ];

  const armsSleep: readonly Px[] = [
    [15, 28, 8, 3, C.ironDark],
    [24, 28, 8, 3, C.ironDark],
    [21, 29, 6, 1, C.ironMid],
  ];

  // Glowing amber eyes + dark bandana mask over lower face
  const faceAndBandana: readonly Px[] = [
    [19, 17, 10, 4, C.black],
    // Two glowing amber eyes beneath brim (hidden when hat pulled down asleep)
    ...(isSleep
      ? []
      : ([
          [21, 18, 2, 1, C.amber],
          [21, 18, 1, 1, C.amberHot],
          [26, 18, 2, 1, C.amber],
          [26, 18, 1, 1, C.amberHot],
        ] as const)),
    // Dark bandana mask covering nose, cheeks, and chin
    [18, 20, 11, 3, C.ink],
    [19, 20, 9, 1, C.ironMid],
    [20, 21, 7, 2, C.ironDark],
    [22, 20, 3, 1, C.ironLight],
    // Bandana tie tails behind neck
    [16, 20, 2, 2, C.ironDark],
    [15, 21, 1, 2, C.ironMid],
  ];

  // Detailed wide-brim weathered cowboy hat with twisted rope band
  const cowboyHat: readonly Px[] = [
    [18, 10, 11, 2, C.ironDark],
    [20, 10, 7, 1, C.ironMid],
    [17, 12, 13, 3, C.ink],
    [18, 12, 3, 2, C.ironDark],
    // Twisted rope hatband + brass concho
    [17, 15, 13, 1, C.woodDark],
    [18, 15, 2, 1, C.woodLight],
    [22, 15, 2, 1, C.woodLight],
    [26, 15, 2, 1, C.woodLight],
    [23, 15, 2, 1, C.amber],
    // Wide weathered brim
    [11, 16, 25, 2, C.ink],
    [10, 17, 27, 1, C.ironDark],
    [12, 16, 23, 1, C.ironMid],
    [34, 16, 3, 1, C.ironLight],
  ];

  const hatTransform = isSleep
    ? "translate(0, 2) rotate(4 24 16)"
    : isHover || isAim || isDrag
      ? "translate(0, -1) rotate(-5 24 16)"
      : "translate(0, 0)";

  // Holstered silver revolver on hip (idle / sleep)
  const revolverHolstered: readonly Px[] = [
    [30, 32, 3, 2, C.woodLight],
    [29, 33, 3, 3, C.silver],
    [30, 34, 2, 2, C.chrome],
    [29, 36, 2, 3, C.ironMid],
  ];

  // Drawn silver revolver with detailed cylinder aimed right (Click 1 Revolver Fan)
  const revolverAimed: readonly Px[] = [
    [31, 26, 2, 3, C.woodLight],
    [32, 25, 4, 3, C.silver],
    [33, 25, 2, 2, C.chrome], // Rotating cylinder
    [34, 26, 1, 1, C.steel], // Cylinder flute
    [36, 25, 7, 1, C.chrome],
    [36, 26, 5, 1, C.steel],
    [35, 27, 2, 1, C.ironLight],
  ];

  // Prominent long double-barrel shotgun held across body (Click 2 Shotgun Blast)
  const shotgunHeld: readonly Px[] = [
    [17, 27, 5, 3, C.wood],
    [21, 26, 5, 3, C.woodLight],
    [25, 25, 6, 3, C.ironLight],
    [27, 26, 3, 1, C.steel],
    // Twin parallel barrels
    [31, 25, 15, 1, C.chrome],
    [31, 26, 15, 1, C.ironDark],
    [31, 27, 15, 1, C.silver],
    [29, 28, 7, 1, C.woodLight],
  ];

  // Subtle ambient gunsmoke wisps rising during idle / hover / aim
  const smokeOffsets = [
    [34, 23 - (smokePhase % 3), C.smokeLight],
    [35 - (smokePhase % 2), 18 - (smokePhase % 3), C.smokeMid],
    [34 + (smokePhase % 2), 13 - (smokePhase % 4), C.smokeDark],
  ] as const;

  const smokePuffs: readonly Px[] =
    isRevolver || isShotgun || isSleep || isDrag
      ? []
      : smokeOffsets.map(([sx, sy, col], i) => [
          sx,
          Math.max(4, sy),
          i === 2 ? 2 : 1,
          1,
          col,
        ]);

  // Muzzle flashes for Click 1 (revolver fan), Fourth-wall shot, and Shotgun blast
  const muzzleFx: readonly Px[] =
    (isRevolver && shotFlashIdx > 0) || stance === "fourthwall"
      ? [
          [43, 24, 2, 4, C.amber],
          [44, 25, 4, 2, C.amberHot],
          [44, 23, 1, 1, C.amberHot],
          [44, 28, 1, 1, C.amberHot],
        ]
      : isShotgun
        ? [
            [45, 23, 2, 6, C.orange],
            [45, 24, 3, 4, C.amber],
            [46, 25, 2, 2, C.amberHot],
          ]
        : [];

  const clampedGunAimDeg = Math.max(-48, Math.min(38, aimAngleDeg));
  const coatSkew = isDrag && !reducedMotion ? -8 : 0;

  return (
    <g>
      <g
        data-layer="back-shotgun"
        transform={`translate(${kickX + sleepLeanX}, ${breatheY})`}
      >
        <PixelLayer rects={backShotgun} />
      </g>

      <g
        data-layer="coat"
        transform={`translate(${kickX + sleepLeanX}, ${breatheY}) skewX(${coatSkew})`}
        style={{ transformOrigin: "23px 28px", transformBox: "view-box" }}
      >
        <PixelLayer rects={coatFrames[idleFrame]} />
      </g>

      <g
        data-layer="legs-boots"
        transform={`translate(${sleepLeanX}, ${isDrag ? 1 : 0})`}
      >
        <PixelLayer rects={legsBoots} />
      </g>

      <g
        data-layer="torso-armor"
        transform={`translate(${kickX + sleepLeanX}, ${breatheY})`}
      >
        <PixelLayer rects={torsoBandolier} />
        {isSleep ? (
          <PixelLayer rects={armsSleep} />
        ) : isShotgun ? (
          <PixelLayer rects={armsShotgun} />
        ) : isAim ? (
          <g transform={`rotate(${clampedGunAimDeg} 24 26)`}>
            <PixelLayer rects={armsHoverSpin} />
          </g>
        ) : isRevolver ? (
          <PixelLayer rects={armsRevolverFan} />
        ) : isHover ? (
          <PixelLayer rects={armsHoverSpin} />
        ) : (
          <PixelLayer rects={armsIdle} />
        )}
      </g>

      <g
        data-layer="head"
        transform={`translate(${kickX + sleepLeanX}, ${breatheY})`}
      >
        <PixelLayer rects={faceAndBandana} />
        <g transform={hatTransform}>
          <PixelLayer rects={cowboyHat} />
        </g>
      </g>

      <g
        data-layer="weapon"
        transform={`translate(${kickX + sleepLeanX}, ${breatheY})`}
      >
        {isShotgun ? (
          <PixelLayer rects={shotgunHeld} />
        ) : isAim ? (
          <g transform={`rotate(${clampedGunAimDeg} 24 26)`}>
            <PixelLayer rects={revolverAimed} />
          </g>
        ) : isRevolver ? (
          <PixelLayer rects={revolverAimed} />
        ) : isHover ? (
          /* Hover continuous finger-spin loop on detailed silver revolver with rotating cylinder */
          <g transform="translate(36, 26)">
            <motion.g
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 0.65, repeat: Infinity, ease: "linear" }
              }
            >
              <rect x={-2} y={0} width={2} height={3} fill={C.woodLight} />
              <rect x={-1} y={-2} width={3} height={3} fill={C.silver} />
              <rect x={0} y={-2} width={2} height={2} fill={C.chrome} />
              <rect x={1} y={-1} width={1} height={1} fill={C.steel} />
              <rect x={2} y={-2} width={5} height={1} fill={C.white} />
              <rect x={2} y={-1} width={4} height={1} fill={C.silver} />
            </motion.g>
          </g>
        ) : (
          <PixelLayer rects={revolverHolstered} />
        )}
      </g>

      <g
        data-layer="fx"
        transform={`translate(${kickX + sleepLeanX}, ${breatheY})`}
      >
        <PixelLayer rects={smokePuffs} />
        <PixelLayer rects={muzzleFx} />
      </g>
    </g>
  );
}

export function WarriorSprite({
  warrior,
  stance,
  facing,
  aimAngleDeg = 0,
  isHitFlash = false,
  idleFrame,
  glintStep,
  dripStep,
  smokePhase,
  shotFlashIdx,
  reducedMotion,
  className = "w-[96px] h-[96px] sm:w-[132px] sm:h-[132px]",
}: WarriorSpriteProps) {
  const resolvedFacing: WarriorFacing =
    facing ?? (warrior === "berserker" ? "left" : "right");

  return (
    <svg
      viewBox="0 0 48 48"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`${className} ${
        isHitFlash
          ? "brightness-200 saturate-200 drop-shadow-[0_0_12px_rgba(239,68,68,0.95)]"
          : ""
      }`}
    >
      <g
        transform={
          resolvedFacing === "left" ? "translate(48, 0) scale(-1, 1)" : undefined
        }
      >
        {warrior === "berserker" ? (
          <BerserkerSvg
            stance={stance}
            aimAngleDeg={aimAngleDeg}
            idleFrame={idleFrame}
            glintStep={glintStep}
            dripStep={dripStep}
            reducedMotion={reducedMotion}
          />
        ) : (
          <GunslingerSvg
            stance={stance}
            aimAngleDeg={aimAngleDeg}
            idleFrame={idleFrame}
            smokePhase={smokePhase}
            shotFlashIdx={shotFlashIdx}
            reducedMotion={reducedMotion}
          />
        )}
      </g>
    </svg>
  );
}
