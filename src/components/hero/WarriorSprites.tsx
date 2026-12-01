"use client";

import { motion } from "framer-motion";

export type WarriorId = "berserker" | "gunslinger";

export type WarriorStance =
  | "idle"
  | "hover"
  | "cleave"
  | "revolver"
  | "shotgun"
  | "sleep";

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
  idleFrame,
  glintStep,
  dripStep,
  reducedMotion,
}: Omit<WarriorSpriteProps, "warrior" | "smokePhase" | "shotFlashIdx" | "className">) {
  const isHover = stance === "hover";
  const isCleave = stance === "cleave";
  const isSleep = stance === "sleep";

  const breatheY =
    !isHover && !isCleave && !isSleep && (idleFrame === 1 || idleFrame === 2)
      ? 1
      : 0;
  const crouchY = isHover ? 2 : 0;
  const bodyY = breatheY + crouchY;
  const lungeX = isCleave ? 2 : 0;

  const capeSkew = reducedMotion
    ? 0
    : isHover
      ? [-5, 2, 6, -3][idleFrame]
      : isSleep
        ? [-1, 0, 1, 0][idleFrame]
        : [-2, 1, 3, -1][idleFrame];

  const eyeColor = isSleep
    ? C.amberDim
    : isHover || isCleave
      ? C.amberHot
      : C.amber;

  // 4-frame fluttering tattered crimson cape
  const capeFrames: readonly (readonly Px[])[] = [
    [
      [11, 21, 5, 4, C.crimsonDark],
      [7, 22, 6, 6, C.crimson],
      [4, 24, 5, 6, C.crimsonBright],
      [3, 27, 4, 6, C.crimson],
      [5, 31, 6, 4, C.crimsonDark],
      [3, 33, 3, 3, C.crimsonDeep],
      [7, 34, 4, 3, C.crimson],
      [9, 36, 3, 2, C.crimsonDeep],
      [11, 26, 4, 10, C.crimsonDeep],
    ],
    [
      [11, 21, 5, 4, C.crimsonDark],
      [6, 22, 7, 6, C.crimson],
      [3, 25, 5, 5, C.crimsonBright],
      [2, 28, 4, 5, C.crimson],
      [4, 32, 6, 4, C.crimsonDark],
      [2, 34, 3, 3, C.crimsonDeep],
      [6, 35, 4, 2, C.crimson],
      [10, 35, 4, 3, C.crimsonDeep],
      [11, 26, 4, 9, C.crimsonDeep],
    ],
    [
      [11, 21, 5, 4, C.crimsonDark],
      [8, 22, 6, 6, C.crimson],
      [5, 24, 5, 6, C.crimsonBright],
      [4, 28, 4, 5, C.crimson],
      [6, 31, 6, 4, C.crimsonDark],
      [4, 34, 3, 3, C.crimsonDeep],
      [8, 34, 4, 3, C.crimson],
      [10, 36, 3, 2, C.crimsonDeep],
      [11, 26, 4, 10, C.crimsonDeep],
    ],
    [
      [11, 21, 5, 4, C.crimsonDark],
      [7, 23, 6, 5, C.crimson],
      [4, 25, 4, 6, C.crimsonBright],
      [3, 29, 4, 5, C.crimson],
      [5, 32, 6, 4, C.crimsonDark],
      [3, 35, 3, 2, C.crimsonDeep],
      [7, 35, 4, 2, C.crimson],
      [9, 36, 3, 2, C.crimsonDeep],
      [11, 26, 4, 9, C.crimsonDeep],
    ],
  ];

  // Heavy tank legs & boots grounded at y=39
  const legsBoots: readonly Px[] = [
    [13, 31, 4, 5, C.ink],
    [13, 32, 3, 2, C.ironDark],
    [12, 36, 5, 3, C.ironDark],
    [12, 36, 4, 1, C.ironMid],
    [11, 38, 6, 1, C.black],
    [23, 31, 4, 5, C.ink],
    [24, 32, 3, 2, C.ironDark],
    [23, 36, 5, 3, C.ironDark],
    [24, 36, 4, 1, C.ironMid],
    [23, 38, 6, 1, C.black],
  ];

  // Muscular dark-iron torso + oversized layered shoulder pauldrons
  const torsoArmor: readonly Px[] = [
    // Oversized layered pauldrons
    [8, 20, 6, 5, C.ironDark],
    [9, 19, 5, 2, C.ironLight],
    [8, 22, 5, 1, C.ironMid],
    [8, 24, 4, 1, C.crimsonDark],
    [26, 20, 6, 5, C.ironDark],
    [26, 19, 5, 2, C.ironLight],
    [27, 22, 5, 1, C.ironMid],
    [28, 24, 4, 1, C.crimsonDark],

    // Broad iron chest cuirass
    [13, 21, 14, 9, C.ink],
    [14, 21, 5, 4, C.ironDark],
    [21, 21, 5, 4, C.ironDark],
    [15, 22, 3, 2, C.ironMid],
    [22, 22, 3, 2, C.ironMid],
    [19, 21, 2, 7, C.black],
    // Crimson chest strap & waist belt
    [14, 25, 12, 2, C.crimsonDark],
    [18, 25, 4, 2, C.crimson],
    [13, 28, 14, 3, C.ironDark],
    [18, 29, 4, 2, C.ironLight],
    [19, 29, 2, 1, C.crimsonBright],
  ];

  const armsIdle: readonly Px[] = [
    // Left heavy gauntlet
    [8, 25, 4, 4, C.ink],
    [9, 26, 3, 2, C.ironMid],
    [9, 29, 3, 2, C.ironDark],
    // Right gauntlet gripping diagonal greatsword behind shoulder
    [27, 24, 4, 3, C.ironDark],
    [28, 22, 3, 3, C.ironMid],
  ];

  const armsHover: readonly Px[] = [
    // Both gauntlets forward gripping hilt in combat guard
    [10, 25, 5, 3, C.ironDark],
    [15, 25, 4, 3, C.ironMid],
    [22, 24, 5, 3, C.ironMid],
    [26, 24, 4, 3, C.ironDark],
  ];

  const armsCleave: readonly Px[] = [
    [9, 24, 4, 4, C.ironDark],
    [26, 23, 5, 3, C.ironMid],
    [29, 24, 3, 3, C.ironLight],
  ];

  const armsSleep: readonly Px[] = [
    // Both gauntleted hands resting atop vertical sword pommel
    [11, 24, 6, 3, C.ironDark],
    [16, 22, 3, 3, C.ironMid],
    [23, 24, 6, 3, C.ironDark],
    [21, 22, 3, 3, C.ironMid],
  ];

  // Spiky dark hair + distinct white pixel streak + glowing amber eye slit
  const headLayers: readonly Px[] = [
    // Spiky dark hair silhouette
    [15, 13, 2, 2, C.ink],
    [18, 12, 2, 3, C.black],
    [21, 13, 2, 2, C.ink],
    [24, 14, 2, 2, C.ironDark],
    [14, 14, 11, 4, C.ink],
    [15, 14, 4, 2, C.ironDark],
    // Distinct white pixel streak at the front lock
    [21, 14, 2, 1, C.white],
    [22, 15, 2, 2, C.cloth],
    [23, 17, 1, 1, C.silver],
    // Face & fierce glowing amber eye slit
    [16, 17, 9, 4, C.black],
    [15, 18, 2, 3, C.ironDark],
    [20, 18, 4, 1, C.ironMid],
    [20, 18, 3, 1, eyeColor],
    [18, 20, 6, 1, C.ink],
  ];

  // Periodic metallic glint segments along diagonal idle greatsword
  const glintRects: readonly Px[] =
    glintStep === 1
      ? [[36, 9, 2, 2, C.white]]
      : glintStep === 2
        ? [[34, 11, 2, 2, C.white]]
        : glintStep === 3
          ? [[31, 14, 2, 2, C.amberHot]]
          : glintStep === 4
            ? [[29, 16, 2, 2, C.white]]
            : [];

  // Colossal blood-stained iron greatsword (idle resting across shoulder)
  const swordIdle: readonly Px[] = [
    // White cloth-wrapped hilt + heavy guard
    [25, 22, 2, 2, C.cloth],
    [26, 20, 2, 2, C.white],
    [25, 19, 4, 2, C.ironDark],
    // Broad iron blade with beveled silver edge (sweeping across shoulder to y=8)
    [28, 17, 3, 3, C.ironLight],
    [29, 15, 3, 3, C.steel],
    [31, 13, 3, 3, C.ironLight],
    [33, 11, 3, 3, C.steel],
    [35, 9, 3, 3, C.silver],
    [37, 8, 2, 3, C.chrome],
    // Keen upper edge highlights
    [28, 16, 1, 1, C.silver],
    [30, 14, 1, 1, C.silver],
    [32, 12, 1, 1, C.chrome],
    [34, 10, 1, 1, C.chrome],
    [36, 8, 2, 1, C.white],
    // Dark crimson blood stains along blade edge
    [29, 18, 2, 1, C.crimsonDark],
    [31, 15, 2, 2, C.crimson],
    [33, 13, 2, 1, C.crimsonDark],
    [35, 11, 2, 2, C.crimsonBright],
    [37, 9, 2, 2, C.crimson],
    ...glintRects,
  ];

  // Hover crouched guard greatsword
  const swordHover: readonly Px[] = [
    [21, 25, 3, 2, C.cloth],
    [23, 23, 2, 4, C.ironDark],
    [25, 22, 4, 3, C.ironLight],
    [28, 20, 4, 3, C.steel],
    [31, 18, 4, 3, C.silver],
    [34, 16, 4, 3, C.chrome],
    [37, 14, 2, 2, C.white],
    // Blood edge
    [27, 23, 3, 1, C.crimsonDark],
    [30, 21, 3, 1, C.crimson],
    [33, 19, 3, 1, C.crimsonBright],
    [36, 17, 2, 1, C.crimson],
  ];

  // Attack forward cleave follow-through
  const swordCleave: readonly Px[] = [
    [25, 23, 3, 2, C.cloth],
    [27, 22, 2, 4, C.ironDark],
    [29, 23, 4, 3, C.ironLight],
    [32, 24, 4, 3, C.silver],
    [35, 25, 4, 3, C.chrome],
    [38, 26, 2, 2, C.white],
    [31, 25, 4, 1, C.crimson],
    [35, 27, 3, 1, C.crimsonBright],
  ];

  // Sleep stance: greatsword planted vertically into selection box border at y=39
  const swordSleepPlanted: readonly Px[] = [
    // Pommel & white cloth-wrapped hilt
    [19, 19, 2, 1, C.steel],
    [19, 20, 2, 3, C.cloth],
    [17, 23, 6, 2, C.ironDark],
    // Vertical colossal blade planted straight down to y=39
    [18, 25, 4, 13, C.ironLight],
    [19, 25, 2, 13, C.silver],
    [19, 38, 2, 1, C.chrome],
    // Crimson blood streaks on planted blade
    [18, 28, 1, 3, C.crimson],
    [21, 31, 1, 4, C.crimsonDark],
    [18, 34, 1, 2, C.crimsonBright],
  ];

  // Animated dripping blood droplet from blade edge during idle
  const dripRects: readonly Px[] =
    !isHover && !isCleave && !isSleep && dripStep > 0
      ? (() => {
          const dropY = [0, 11, 15, 21, 28, 35][dripStep] ?? 0;
          if (!dropY) return [];
          return [[35, dropY, 1, dripStep <= 2 ? 2 : 1, C.crimsonBright]];
        })()
      : [];

  return (
    <g>
      <g
        data-layer="cape"
        transform={`translate(${lungeX}, ${bodyY}) skewX(${capeSkew})`}
        style={{ transformOrigin: "14px 22px", transformBox: "view-box" }}
      >
        <PixelLayer rects={capeFrames[idleFrame]} />
      </g>

      <g data-layer="legs-boots" transform={`translate(${lungeX}, 0)`}>
        <PixelLayer rects={legsBoots} />
      </g>

      <g data-layer="torso-armor" transform={`translate(${lungeX}, ${bodyY})`}>
        <PixelLayer rects={torsoArmor} />
        {isSleep ? (
          <PixelLayer rects={armsSleep} />
        ) : isCleave ? (
          <PixelLayer rects={armsCleave} />
        ) : isHover ? (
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

      <g
        data-layer="weapon"
        transform={`translate(${lungeX}, ${isSleep ? 0 : bodyY})`}
      >
        {isSleep ? (
          <PixelLayer rects={swordSleepPlanted} />
        ) : isCleave ? (
          <PixelLayer rects={swordCleave} />
        ) : isHover ? (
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
  idleFrame,
  smokePhase,
  shotFlashIdx,
  reducedMotion,
}: Omit<WarriorSpriteProps, "warrior" | "glintStep" | "dripStep" | "className">) {
  const isHover = stance === "hover";
  const isRevolver = stance === "revolver";
  const isShotgun = stance === "shotgun";
  const isSleep = stance === "sleep";

  const breatheY =
    !isHover && !isRevolver && !isShotgun && !isSleep && idleFrame === 2
      ? 1
      : 0;
  const kickX = isShotgun ? -2 : isRevolver && shotFlashIdx > 0 ? -1 : 0;
  const sleepLeanX = isSleep ? -1 : 0;

  // Back-slung double-barrel shotgun (hidden when unsheathed for Click 2 shotgun blast)
  const backShotgun: readonly Px[] = isShotgun
    ? []
    : [
        // Twin steel barrels rising behind left shoulder
        [10, 12, 2, 2, C.silver],
        [11, 13, 2, 2, C.ironLight],
        [12, 15, 2, 2, C.silver],
        [13, 17, 2, 3, C.ironMid],
        // Walnut wooden stock visible behind lower right hip
        [24, 29, 2, 2, C.wood],
        [25, 31, 3, 2, C.woodLight],
        [27, 32, 2, 2, C.woodDark],
      ];

  // Duster coat swaying gently at bottom hem
  const coatFrames: readonly (readonly Px[])[] = [
    [
      [13, 23, 13, 9, C.ink],
      [11, 28, 4, 6, C.ironDark],
      [10, 32, 3, 3, C.ironMid],
      [25, 28, 3, 6, C.ironDark],
      [27, 31, 2, 3, C.ironMid],
    ],
    [
      [13, 23, 13, 9, C.ink],
      [11, 28, 3, 6, C.ironDark],
      [9, 31, 3, 3, C.ironMid],
      [25, 28, 4, 6, C.ironDark],
      [28, 32, 2, 2, C.ironMid],
    ],
    [
      [13, 23, 13, 9, C.ink],
      [12, 28, 3, 7, C.ironDark],
      [10, 33, 3, 2, C.ironMid],
      [25, 28, 3, 6, C.ironDark],
      [27, 32, 2, 2, C.ironMid],
    ],
    [
      [13, 23, 13, 9, C.ink],
      [11, 28, 4, 6, C.ironDark],
      [10, 31, 2, 3, C.ironMid],
      [25, 28, 3, 7, C.ironDark],
      [27, 33, 2, 2, C.ironMid],
    ],
  ];

  // Boots + tiny silver pixel spurs grounded cleanly at y=39
  const legsBoots: readonly Px[] = [
    [14, 32, 4, 5, C.ink],
    [13, 36, 5, 3, C.ironDark],
    [13, 38, 5, 1, C.black],
    [12, 37, 1, 1, C.chrome], // Left silver spur
    [22, 32, 4, 5, C.ink],
    [22, 36, 5, 3, C.ironDark],
    [22, 38, 6, 1, C.black],
    [21, 37, 1, 1, C.chrome], // Right silver spur
  ];

  // High-collar duster torso + leather chest bandolier with brass cartridges
  const torsoBandolier: readonly Px[] = [
    // High duster collar
    [15, 20, 10, 2, C.ironDark],
    [14, 21, 2, 2, C.ironMid],
    [24, 21, 2, 2, C.ironMid],
    // Duster shoulders & chest
    [13, 22, 14, 8, C.ink],
    [14, 22, 12, 2, C.ironDark],
    // Leather chest bandolier
    [15, 22, 2, 2, C.wood],
    [17, 23, 2, 2, C.woodLight],
    [19, 24, 2, 2, C.wood],
    [21, 25, 2, 2, C.woodLight],
    [23, 26, 2, 2, C.wood],
    // Brass cartridges on bandolier
    [16, 22, 1, 1, C.amber],
    [18, 23, 1, 1, C.amber],
    [20, 24, 1, 1, C.amber],
    [22, 25, 1, 1, C.amber],
    // Belt & buckle
    [14, 29, 12, 2, C.woodDark],
    [19, 29, 2, 2, C.amber],
  ];

  const armsIdle: readonly Px[] = [
    // Casual hip-lean arms
    [11, 23, 3, 5, C.ink],
    [11, 27, 2, 2, C.ironMid],
    [25, 23, 3, 5, C.ink],
    [25, 27, 2, 2, C.ironMid],
  ];

  const armsHoverSpin: readonly Px[] = [
    [11, 24, 3, 4, C.ink],
    [25, 23, 4, 2, C.ironDark],
    [27, 23, 2, 2, C.ironMid],
  ];

  const armsRevolverFan: readonly Px[] = [
    // Left hand fanning across hammer, right aiming forward
    [15, 23, 6, 2, C.ironDark],
    [20, 22, 4, 2, C.ironMid],
    [24, 23, 3, 2, C.ironDark],
  ];

  const armsShotgun: readonly Px[] = [
    // Both hands bracing unsheathed double-barrel shotgun
    [15, 24, 4, 2, C.ironDark],
    [23, 24, 4, 2, C.ironMid],
  ];

  const armsSleep: readonly Px[] = [
    // Crossed relaxed arms while leaning back
    [13, 25, 6, 2, C.ironDark],
    [20, 25, 6, 2, C.ironDark],
  ];

  // Face shadow, glowing amber eyes, and lit cigar
  const emberGlow =
    smokePhase % 4 === 0 ? C.amberHot : smokePhase % 2 === 1 ? C.amber : C.orange;

  const faceAndCigar: readonly Px[] = [
    [16, 17, 8, 4, C.black],
    // Two glowing amber eyes beneath brim (hidden when hat pulled down asleep)
    ...(isSleep
      ? []
      : ([
          [18, 18, 1, 1, C.amber],
          [22, 18, 1, 1, C.amber],
        ] as const)),
    // Lit cigar clenched in mouth
    [22, 20, 3, 1, C.woodLight],
    [25, 20, 1, 1, emberGlow],
  ];

  // Low-tilted wide-brim dark cowboy hat
  const cowboyHat: readonly Px[] = [
    [16, 11, 8, 2, C.ironDark],
    [15, 12, 10, 3, C.ink],
    [15, 14, 10, 1, C.woodDark],
    [19, 14, 2, 1, C.amber],
    [11, 15, 18, 2, C.ink],
    [10, 16, 20, 1, C.ironDark],
    [12, 15, 16, 1, C.ironMid],
  ];

  const hatTransform = isSleep
    ? "translate(0, 2) rotate(3 20 15)"
    : isHover
      ? "translate(0, -1) rotate(-4 20 15)"
      : "translate(0, 0)";

  // Holstered silver revolver (idle / sleep)
  const revolverHolstered: readonly Px[] = [
    [25, 28, 2, 2, C.woodLight],
    [24, 29, 2, 2, C.silver],
    [24, 31, 1, 2, C.chrome],
  ];

  // Drawn silver revolver aimed forward (Click 1 Revolver Fan)
  const revolverAimed: readonly Px[] = [
    [26, 23, 2, 2, C.woodLight],
    [27, 22, 3, 2, C.silver],
    [29, 22, 5, 1, C.chrome],
    [30, 23, 3, 1, C.steel],
  ];

  // Long double-barrel shotgun held across body (Click 2 Shotgun Blast)
  const shotgunHeld: readonly Px[] = [
    [16, 24, 4, 2, C.wood],
    [19, 23, 4, 2, C.woodLight],
    [22, 22, 5, 2, C.ironLight],
    [26, 22, 12, 1, C.chrome],
    [26, 23, 12, 1, C.silver],
    [24, 24, 5, 1, C.woodLight],
  ];

  // Continuous rising gray-white pixel smoke puffs from lit cigar tip (25,19)
  const smokeOffsets = [
    [25, 18 - (smokePhase % 3), C.smokeLight],
    [26 - (smokePhase % 2), 14 - (smokePhase % 3), C.smokeMid],
    [25 + (smokePhase % 2), 9 - (smokePhase % 4), C.smokeDark],
  ] as const;

  const smokePuffs: readonly Px[] =
    isRevolver || isShotgun
      ? []
      : smokeOffsets.map(([sx, sy, col], i) => [
          sx,
          Math.max(3, sy),
          i === 2 ? 2 : 1,
          1,
          col,
        ]);

  // Muzzle flashes for Click 1 (revolver fan) and Click 2 (twin-barrel shotgun blast)
  const muzzleFx: readonly Px[] =
    isRevolver && shotFlashIdx > 0
      ? [
          [34, 21, 2, 3, C.amber],
          [35, 22, 4, 1, C.amberHot],
          [35, 20, 1, 1, C.amberHot],
          [35, 24, 1, 1, C.amberHot],
        ]
      : isShotgun
        ? [
            [38, 20, 2, 5, C.orange],
            [38, 21, 2, 3, C.amber],
            [39, 22, 1, 2, C.amberHot],
          ]
        : [];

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
        transform={`translate(${kickX + sleepLeanX}, ${breatheY})`}
      >
        <PixelLayer rects={coatFrames[idleFrame]} />
      </g>

      <g data-layer="legs-boots" transform={`translate(${sleepLeanX}, 0)`}>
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
        <PixelLayer rects={faceAndCigar} />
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
        ) : isRevolver ? (
          <PixelLayer rects={revolverAimed} />
        ) : isHover ? (
          /* Hover continuous finger-spin loop on silver revolver */
          <g transform="translate(29, 23)">
            <motion.g
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 0.65, repeat: Infinity, ease: "linear" }
              }
            >
              <rect x={-1} y={-1} width={2} height={2} fill={C.woodLight} />
              <rect x={0} y={-2} width={2} height={3} fill={C.silver} />
              <rect x={1} y={-2} width={4} height={1} fill={C.white} />
              <rect x={0} y={1} width={1} height={1} fill={C.chrome} />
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
  idleFrame,
  glintStep,
  dripStep,
  smokePhase,
  shotFlashIdx,
  reducedMotion,
  className = "w-[58px] h-[58px] sm:w-[68px] sm:h-[68px]",
}: WarriorSpriteProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {warrior === "berserker" ? (
        <BerserkerSvg
          stance={stance}
          idleFrame={idleFrame}
          glintStep={glintStep}
          dripStep={dripStep}
          reducedMotion={reducedMotion}
        />
      ) : (
        <GunslingerSvg
          stance={stance}
          idleFrame={idleFrame}
          smokePhase={smokePhase}
          shotFlashIdx={shotFlashIdx}
          reducedMotion={reducedMotion}
        />
      )}
    </svg>
  );
}
