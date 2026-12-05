"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Code2,
  ExternalLink,
  FolderGit2,
  Layers,
  Terminal,
} from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import {
  HEATMAP_MONTHS,
  HEATMAP_PALETTE,
  PORTFOLIO,
  getHeatmapColumns,
  type AccentColor,
  type ProjectItem,
} from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";
import { SectionDivider } from "@/components/layout/SectionDivider";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { IntroSection } from "@/components/home/IntroSection";
import { ContactSection } from "@/components/home/ContactSection";
import { ProjectPreviewFrame } from "@/components/projects/ProjectPreviewFrame";
import { ACCENT_TOKENS } from "@/components/projects/accentStyles";
import { WireframeBoxReveal } from "@/components/motion/WireframeBoxReveal";
import { useIntro } from "@/components/motion/IntroContext";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface HomeClientProps {
  hasAvatar: boolean;
}

interface GithubStatItem {
  id: "repos" | "shipped" | "dsa" | "languages";
  value: string;
  label: string;
  sublabel: string;
  accent: AccentColor;
  icon: typeof FolderGit2;
}

const GITHUB_REPOS_CACHE_KEY = "mks_gh_public_repos";

const STAT_ICON_COLORS: Record<AccentColor, string> = {
  amber: "text-amber-400",
  blue: "text-blue-400",
  emerald: "text-emerald-400",
};

const SKILL_MORPH_LABELS: Record<string, string> = {
  "Next.js": "AARC · WorkFlow",
  TypeScript: "AARC · WorkFlow",
  "Tailwind CSS": "AARC · WorkFlow",
  FastAPI: "AARC",
  PostgreSQL: "AARC · WorkFlow",
  SQLAlchemy: "AARC",
  Alembic: "AARC",
  "Groq LLM": "AARC",
  React: "WorkFlow",
  Zustand: "WorkFlow",
  "TanStack Table": "WorkFlow",
  ".NET 10": "WorkFlow",
  GraphQL: "WorkFlow",
  "REST APIs": "AARC · Anvaya",
  "Node.js": "Anvaya",
  HTML5: "Anvaya",
  CSS3: "Anvaya",
  JavaScript: "Anvaya",
  "OpenRouter API": "Anvaya",
  Vercel: "All 3 Live Apps",
  Render: "Backend Hosting",
  Docker: "Containers",
  "C++": "150+ DSA",
  "DSA (150+ problems solved on LeetCode, CodeChef & TakeUForward)": "LeetCode · CodeChef · TUF",
  C: "Core Languages",
  Python: "AARC · Core",
  Java: "Core Languages",
  SQL: "PostgreSQL · DBMS",
  "C#": ".NET 10 · WorkFlow",
  OOP: "Core CS",
  OS: "B.Tech Core",
  DBMS: "B.Tech Core",
  "Computer Networks": "B.Tech Core",
  Git: "Daily Workflow",
  GitHub: "Daily Workflow",
  "Visual Studio Code": "Daily Workflow",
};

const SECTION_IDS = ["01", "02", "03", "04", "05", "06"] as const;
type SectionNumber = 1 | 2 | 3 | 4 | 5 | 6;

function SkillMorphPill({
  skill,
  morphLabel,
  isActive,
  onActivate,
  onDeactivate,
  onToggle,
}: {
  skill: string;
  morphLabel: string;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onToggle: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [edgeAlign, setEdgeAlign] = useState<"left" | "center" | "right">(
    "center"
  );

  const updateEdgeAlignment = useCallback(() => {
    if (!btnRef.current || typeof window === "undefined") return;
    const rect = btnRef.current.getBoundingClientRect();
    const container = btnRef.current.closest("[data-intro-target]");
    const containerRect = container?.getBoundingClientRect();
    const minLeft = Math.max(12, (containerRect?.left ?? 0) + 8);
    const maxRight = Math.min(
      window.innerWidth - 12,
      (containerRect?.right ?? window.innerWidth) - 8
    );
    const extraHalf = Math.max(0, (morphLabel.length - skill.length) * 4);
    if (rect.left - extraHalf < minLeft) {
      setEdgeAlign("left");
    } else if (rect.right + extraHalf > maxRight) {
      setEdgeAlign("right");
    } else {
      setEdgeAlign("center");
    }
  }, [morphLabel.length, skill.length]);

  const handleEnter = () => {
    updateEdgeAlignment();
    onActivate();
  };

  const handleClick = () => {
    updateEdgeAlignment();
    onToggle();
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onMouseEnter={handleEnter}
      onMouseLeave={onDeactivate}
      onFocus={handleEnter}
      onBlur={onDeactivate}
      onClick={handleClick}
      aria-pressed={isActive}
      className="relative inline-flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/60 rounded-md"
    >
      {/* Natural-width base pill reserves exact space (zero reflow/layout shift) */}
      <span
        className={`inline-flex items-center border font-mono text-xs px-3 py-1.5 rounded-md transition-opacity duration-150 ${
          isActive
            ? "opacity-0 border-transparent"
            : "opacity-100 bg-[#121217] border-white/10 text-[#A1A1AA]"
        }`}
      >
        {skill}
      </span>

      {/* Centered in-place morphed overlay pill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 min-w-full z-20 inline-flex items-center justify-center whitespace-nowrap font-mono text-xs px-3 py-1.5 rounded-md bg-[#16120A] border border-amber-500/60 text-amber-300 shadow-[0_4px_20px_rgba(0,0,0,0.6)] transition-all duration-150 ${
          edgeAlign === "left"
            ? "left-0"
            : edgeAlign === "right"
              ? "right-0"
              : "left-1/2 -translate-x-1/2"
        } ${isActive ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
      >
        {morphLabel}
      </span>
    </button>
  );
}

export function HomeClient({ hasAvatar }: HomeClientProps) {
  const { replayKey } = useIntro();
  return <HomeInner key={replayKey} hasAvatar={hasAvatar} />;
}

function HomeInner({ hasAvatar }: HomeClientProps) {
  const {
    hydrated,
    reducedMotion,
    isMobile,
    hasHeroCompleted,
    hasSkipped,
    hasUserScrolled,
    tourTargetSection,
    builtSections,
    heroPlaying,
    completeHeroIntro,
    markSectionBuilt,
  } = useIntro();

  const [initialBuiltSections] = useState(() => builtSections);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [publicRepos, setPublicRepos] = useState<string>("10+");

  // Sequential section queue state (0 = none released yet, 1..6 released one-by-one)
  const [highestEligible, setHighestEligible] = useState<number>(() => {
    let highest = 0;
    for (let i = 0; i < SECTION_IDS.length; i++) {
      if (initialBuiltSections[SECTION_IDS[i]]) highest = i + 1;
    }
    return highest;
  });
  const [releasedUpTo, setReleasedUpTo] = useState<number>(() => {
    let highest = 0;
    for (let i = 0; i < SECTION_IDS.length; i++) {
      if (initialBuiltSections[SECTION_IDS[i]]) highest = i + 1;
    }
    return highest;
  });

  const sec01Ref = useRef<HTMLElement | null>(null);
  const sec02Ref = useRef<HTMLElement | null>(null);
  const sec03Ref = useRef<HTMLElement | null>(null);
  const sec04Ref = useRef<HTMLElement | null>(null);
  const sec05Ref = useRef<HTMLElement | null>(null);
  const sec06Ref = useRef<HTMLElement | null>(null);

  const skipHero = hydrated && (reducedMotion || hasSkipped || hasHeroCompleted);
  const skipGlobal = hydrated && (reducedMotion || hasSkipped);

  const skipSec01 = skipGlobal || Boolean(initialBuiltSections["01"]);
  const skipSec02 = skipGlobal || Boolean(initialBuiltSections["02"]);
  const skipSec03 = skipGlobal || Boolean(initialBuiltSections["03"]);
  const skipSec04 = skipGlobal || Boolean(initialBuiltSections["04"]);
  const skipSec05 = skipGlobal || Boolean(initialBuiltSections["05"]);
  const skipSec06 = skipGlobal || Boolean(initialBuiltSections["06"]);

  // Fetch live public_repos once per tab (cached in sessionStorage, silent fallback "10+")
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const cached = window.sessionStorage.getItem(GITHUB_REPOS_CACHE_KEY);
      if (cached && /^\d+$/.test(cached)) {
        const raf = requestAnimationFrame(() => setPublicRepos(cached));
        return () => cancelAnimationFrame(raf);
      }
    } catch {
      // Ignore storage errors
    }

    const controller = new AbortController();
    fetch("https://api.github.com/users/MohitKSharma2174", {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { public_repos?: unknown } | null) => {
        if (data && typeof data.public_repos === "number") {
          const val = String(data.public_repos);
          setPublicRepos(val);
          try {
            window.sessionStorage.setItem(GITHUB_REPOS_CACHE_KEY, val);
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        // Silent fallback "10+" when offline or rate-limited
      });

    return () => controller.abort();
  }, []);

  // Detect scrolling past hero or rapid scrollbar jumps past sections
  useEffect(() => {
    if (!hydrated || !hasUserScrolled) return;

    const evaluateSectionsOnScroll = () => {
      if (window.scrollY > 220) {
        setScrolledPastHero(true);
      }

      const refs = [sec01Ref, sec02Ref, sec03Ref, sec04Ref, sec05Ref, sec06Ref];
      const thresholdY = window.innerHeight * 0.82;
      let nextEligible = 0;

      refs.forEach((ref, idx) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        // Mark section eligible when 15% has entered (-18% bottom margin) or scrolled past above
        const entryPoint = rect.top + Math.min(rect.height * 0.15, 64);
        if (rect.bottom < 0 || entryPoint <= thresholdY) {
          nextEligible = Math.max(nextEligible, idx + 1);
        }
      });

      if (nextEligible > 0) {
        setHighestEligible((prev) => Math.max(prev, nextEligible));
      }
    };

    const raf = requestAnimationFrame(evaluateSectionsOnScroll);
    window.addEventListener("scroll", evaluateSectionsOnScroll, {
      passive: true,
    });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", evaluateSectionsOnScroll);
    };
  }, [hydrated, hasUserScrolled]);

  // Allow Guided Tour or Ask jump actions to reveal target sections cleanly
  useEffect(() => {
    if (!hydrated || tourTargetSection <= 0) return;
    const raf = requestAnimationFrame(() => {
      setScrolledPastHero(true);
      setHighestEligible((prev) => Math.max(prev, tourTargetSection));
    });
    return () => cancelAnimationFrame(raf);
  }, [hydrated, tourTargetSection]);

  // Strict per-section IntersectionObservers gated by hasUserScrolled === true
  useEffect(() => {
    if (!hydrated || skipGlobal || !hasUserScrolled) return;
    if (!hasHeroCompleted && !scrolledPastHero) return;

    const entriesMap: Array<{
      num: SectionNumber;
      ref: React.RefObject<HTMLElement | null>;
    }> = [
      { num: 1, ref: sec01Ref },
      { num: 2, ref: sec02Ref },
      { num: 3, ref: sec03Ref },
      { num: 4, ref: sec04Ref },
      { num: 5, ref: sec05Ref },
      { num: 6, ref: sec06Ref },
    ];

    const observers: IntersectionObserver[] = [];

    for (const item of entriesMap) {
      const node = item.ref.current;
      if (!node) continue;

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setHighestEligible((prev) => Math.max(prev, item.num));
              observer.disconnect();
              break;
            }
          }
        },
        { rootMargin: "0px 0px -18% 0px", threshold: 0.15 }
      );

      observer.observe(node);
      observers.push(observer);
    }

    return () => {
      for (const obs of observers) obs.disconnect();
    };
  }, [hydrated, skipGlobal, hasUserScrolled, hasHeroCompleted, scrolledPastHero]);

  // Sequential queue pump: release one section at a time (220ms brisk stagger if skipped ahead)
  useEffect(() => {
    if (!hydrated || skipGlobal || !hasUserScrolled) return;
    if (!hasHeroCompleted && !scrolledPastHero) return;
    if (releasedUpTo >= highestEligible) return;

    const nextNum = releasedUpTo + 1;
    const delay = releasedUpTo === 0 ? 0 : 220;

    const timer = setTimeout(() => {
      setReleasedUpTo(nextNum);
      markSectionBuilt(SECTION_IDS[nextNum - 1]);
    }, delay);

    return () => clearTimeout(timer);
  }, [
    hydrated,
    skipGlobal,
    hasUserScrolled,
    hasHeroCompleted,
    scrolledPastHero,
    releasedUpTo,
    highestEligible,
    markSectionBuilt,
  ]);

  const sec01Active = skipSec01 || releasedUpTo >= 1;
  const sec02Active = skipSec02 || releasedUpTo >= 2;
  const sec03Active = skipSec03 || releasedUpTo >= 3;
  const sec04Active = skipSec04 || releasedUpTo >= 4;
  const sec05Active = skipSec05 || releasedUpTo >= 5;
  const sec06Active = skipSec06 || releasedUpTo >= 6;

  const githubStats: GithubStatItem[] = useMemo(
    () => [
      {
        id: "repos",
        value: publicRepos,
        label: "Public Repos",
        sublabel: "@MohitKSharma2174",
        accent: "amber",
        icon: FolderGit2,
      },
      {
        id: "shipped",
        value: "3",
        label: "Shipped Live",
        sublabel: "AARC · WorkFlow · Anvaya",
        accent: "blue",
        icon: Layers,
      },
      {
        id: "dsa",
        value: "150+",
        label: "DSA Solved",
        sublabel: "LeetCode · CodeChef · TUF",
        accent: "emerald",
        icon: Code2,
      },
      {
        id: "languages",
        value: "8",
        label: "Core Languages",
        sublabel: "C++ · Python · TS · C# · SQL",
        accent: "amber",
        icon: Terminal,
      },
    ],
    [publicRepos]
  );

  const heatmapColumns = useMemo(() => getHeatmapColumns(), []);
  const legendLevels = [0, 1, 2, 3, 4] as const;

  const skillToProjects = useMemo(() => {
    const map = new Map<string, ProjectItem[]>();
    for (const group of PORTFOLIO.skillGroups) {
      for (const skill of group.items) {
        const matched = PORTFOLIO.projects.filter((project) =>
          project.techStack.some(
            (tech) => tech.toLowerCase() === skill.toLowerCase()
          )
        );
        if (matched.length > 0) {
          map.set(skill, matched);
        }
      }
    }
    return map;
  }, []);

  const highlightedSlugs = useMemo(() => {
    if (!activeSkill) return new Set<string>();
    const matches = skillToProjects.get(activeSkill) ?? [];
    return new Set(matches.map((p) => p.slug));
  }, [activeSkill, skillToProjects]);

  const aarc = PORTFOLIO.projects[0];
  const workflow = PORTFOLIO.projects[1];
  const anvaya = PORTFOLIO.projects[2];

  const renderProjectRow = (project: ProjectItem) => {
    const accent = ACCENT_TOKENS[project.accentColor];
    const isMatched = highlightedSlugs.has(project.slug);

    return (
      <SpotlightCard highlighted={isMatched}>
        <Link
          href={`/projects?open=${project.slug}`}
          onMouseEnter={() =>
            emitMotionEvent("hover-tick", {
              label: `home-project-${project.slug}`,
            })
          }
          onClick={() =>
            emitMotionEvent("nav-switch", {
              label: `home-project-${project.slug}`,
            })
          }
          className={`group grid grid-cols-1 sm:grid-cols-[210px_1fr] gap-4 rounded-xl border bg-[#101014] p-3.5 sm:p-4 transition-colors ${
            isMatched
              ? "border-amber-500/55 bg-[#151411]"
              : `border-white/[0.08] ${accent.borderHover} hover:bg-[#141419]`
          }`}
        >
          <ProjectPreviewFrame project={project} compact />

          <div className="flex flex-col justify-between min-w-0 py-0.5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold tracking-tight text-[#F4F4F5] group-hover:text-amber-300 transition-colors">
                  {project.title}
                </h3>
                <span className="font-mono text-[11px] text-[#63636E] shrink-0">
                  {project.date}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${accent.badge}`}
                >
                  {project.role}
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA] line-clamp-1">
                {project.oneLiner}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-end">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#63636E] group-hover:text-amber-300 transition-colors">
                OPEN →
              </span>
            </div>
          </div>
        </Link>
      </SpotlightCard>
    );
  };

  const renderSkillGroup = (group: (typeof PORTFOLIO.skillGroups)[number]) => (
    <div key={group.key} className="space-y-2.5">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-400">
        {group.label}
      </h3>
      <div className="flex flex-wrap gap-2">
        {group.items.map((skill) => {
          const morphLabel = SKILL_MORPH_LABELS[skill] ?? skill;
          const isSelected = activeSkill === skill;

          return (
            <SkillMorphPill
              key={skill}
              skill={skill}
              morphLabel={morphLabel}
              isActive={isSelected}
              onActivate={() => {
                setActiveSkill(skill);
                emitMotionEvent("hover-tick", { label: skill });
              }}
              onDeactivate={() =>
                setActiveSkill((cur) => (cur === skill ? null : cur))
              }
              onToggle={() => {
                emitMotionEvent("hover-tick", { label: skill });
                setActiveSkill((cur) => (cur === skill ? null : skill));
              }}
            />
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <HeroSection
        hasAvatar={hasAvatar}
        active={heroPlaying}
        skipImmediately={skipHero}
        isMobile={isMobile}
        onHeroComplete={completeHeroIntro}
      />

      <SectionDivider />

      {/* Section 01: Introduction */}
      <IntroSection
        sectionRef={sec01Ref}
        active={sec01Active}
        skipImmediately={skipSec01}
        isMobile={isMobile}
      />

      <SectionDivider />

      {/* Section 02: GitHub */}
      <section
        id="section-github"
        ref={sec02Ref}
        data-intro-target="github"
        className="px-4 sm:px-6 py-8 sm:py-9"
      >
        <SectionHeader
          index="02"
          title="GITHUB"
          subtitle="Live repository stats, core coding fundamentals, and 42-week activity cadence."
          cursorPersona="Nora"
          subtitlePersona="Leo"
          active={sec02Active}
          skipImmediately={skipSec02}
          isMobile={isMobile}
          rightSlot={
            <span className="font-mono text-[11px] text-[#63636E]">
              {PORTFOLIO.profile.githubHandle}
            </span>
          }
        />

        <WireframeBoxReveal
          persona="Rory"
          label="github-stats"
          active={sec02Active}
          skipImmediately={skipSec02}
          isMobile={isMobile}
          delayMs={100}
          durationMs={650}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {githubStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id}
                  onMouseEnter={() =>
                    emitMotionEvent("hover-tick", {
                      label: `github-stat-${stat.id}`,
                    })
                  }
                  className="rounded-lg border border-white/[0.08] bg-[#101014] p-3.5 transition-colors hover:border-white/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xl font-semibold tracking-tight text-[#F4F4F5]">
                      {stat.value}
                    </span>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${STAT_ICON_COLORS[stat.accent]}`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[#F4F4F5] leading-snug">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#63636E] truncate">
                    {stat.sublabel}
                  </p>
                </div>
              );
            })}
          </div>
        </WireframeBoxReveal>

        <WireframeBoxReveal
          persona="Leo"
          label="github-heatmap"
          active={sec02Active}
          skipImmediately={skipSec02}
          isMobile={isMobile}
          delayMs={320}
          durationMs={650}
          className="mt-4"
        >
          <div className="rounded-xl border border-white/[0.08] bg-[#101014] p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#63636E]">
                ACTIVITY MATRIX · 42W
              </span>
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#63636E]">
                <span>Less</span>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {legendLevels.map((lvl) => (
                    <span
                      key={lvl}
                      className="h-2.5 w-2.5 rounded-[2px] border border-white/[0.04]"
                      style={{ backgroundColor: HEATMAP_PALETTE[lvl] }}
                    />
                  ))}
                </div>
                <span>More</span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-1 mb-1.5 font-mono text-[9px] sm:text-[10px] tracking-wider text-[#63636E]">
              {HEATMAP_MONTHS.map((month) => (
                <span key={month} className="truncate">
                  {month}
                </span>
              ))}
            </div>

            <div
              role="img"
              aria-label="42-week developer activity heatmap"
              className="grid grid-flow-col grid-rows-7 gap-[2px] sm:gap-[3px]"
              style={{ gridTemplateColumns: "repeat(42, minmax(0, 1fr))" }}
            >
              {heatmapColumns.map((week, weekIdx) =>
                week.map((level, dayIdx) => (
                  <span
                    key={`${weekIdx}-${dayIdx}`}
                    data-heatmap-cell="true"
                    onMouseEnter={() =>
                      emitMotionEvent("hover-tick", { label: "heatmap-cell" })
                    }
                    className="aspect-square w-full rounded-[2px] border border-white/[0.03] hover:scale-125 hover:ring-1 hover:ring-emerald-400/60 transition-transform"
                    style={{ backgroundColor: HEATMAP_PALETTE[level] }}
                  />
                ))
              )}
            </div>
          </div>
        </WireframeBoxReveal>

        <WireframeBoxReveal
          persona="Rory"
          label="github-cta"
          active={sec02Active}
          skipImmediately={skipSec02}
          isMobile={isMobile}
          delayMs={780}
          durationMs={480}
          className="mt-4 inline-block max-w-full"
        >
          <a
            href={PORTFOLIO.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() =>
              emitMotionEvent("hover-tick", { label: "github-view-btn" })
            }
            onClick={() =>
              emitMotionEvent("nav-switch", { label: "github-view-btn" })
            }
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] px-3.5 py-2 rounded-lg border border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.18] transition-colors"
          >
            <GitHubIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>VIEW MY GITHUB · @MOHITKSHARMA2174</span>
            <ExternalLink className="w-3 h-3 text-[#63636E]" aria-hidden="true" />
          </a>
        </WireframeBoxReveal>
      </section>

      <SectionDivider />

      {/* Section 03: Skills & Toolbox */}
      <section
        id="section-skills"
        ref={sec03Ref}
        data-intro-target="skills"
        className="px-4 sm:px-6 py-8 sm:py-9"
      >
        <SectionHeader
          index="03"
          title="SKILLS & TOOLBOX"
          subtitle="Hover or tap any stack pill to inspect where it is used."
          cursorPersona="Tara"
          subtitlePersona="Kai"
          active={sec03Active}
          skipImmediately={skipSec03}
          isMobile={isMobile}
        />

        <div className="space-y-5">
          <WireframeBoxReveal
            persona="Mira"
            label="skills-group-primary"
            active={sec03Active}
            skipImmediately={skipSec03}
            isMobile={isMobile}
            delayMs={120}
            durationMs={650}
          >
            <div className="space-y-5">
              {PORTFOLIO.skillGroups.slice(0, 2).map(renderSkillGroup)}
            </div>
          </WireframeBoxReveal>

          <WireframeBoxReveal
            persona="Kai"
            label="skills-group-core"
            active={sec03Active}
            skipImmediately={skipSec03}
            isMobile={isMobile}
            delayMs={300}
            durationMs={650}
          >
            <div className="space-y-5">
              {PORTFOLIO.skillGroups.slice(2).map(renderSkillGroup)}
            </div>
          </WireframeBoxReveal>
        </div>
      </section>

      <SectionDivider />

      {/* Section 04: Selected Work */}
      <section
        id="section-work"
        ref={sec04Ref}
        data-intro-target="work"
        className="px-4 sm:px-6 py-8 sm:py-9"
      >
        <SectionHeader
          index="04"
          title="SELECTED WORK"
          subtitle="Full-stack web apps and AI systems shipped from architecture to deployment."
          cursorPersona="Kai"
          subtitlePersona="Nora"
          active={sec04Active}
          skipImmediately={skipSec04}
          isMobile={isMobile}
          rightSlot={
            <span className="font-mono text-[11px] text-[#63636E]">
              03 SHIPPED
            </span>
          }
        />

        <div className="space-y-4">
          <WireframeBoxReveal
            persona="June"
            label="work-aarc"
            active={sec04Active}
            skipImmediately={skipSec04}
            isMobile={isMobile}
            delayMs={120}
            durationMs={650}
          >
            {renderProjectRow(aarc)}
          </WireframeBoxReveal>

          <WireframeBoxReveal
            persona="Nora"
            label="work-workflow"
            active={sec04Active}
            skipImmediately={skipSec04}
            isMobile={isMobile}
            delayMs={240}
            durationMs={650}
          >
            {renderProjectRow(workflow)}
          </WireframeBoxReveal>

          <WireframeBoxReveal
            persona="June"
            label="work-anvaya"
            active={sec04Active}
            skipImmediately={skipSec04}
            isMobile={isMobile}
            delayMs={360}
            durationMs={650}
          >
            {renderProjectRow(anvaya)}
          </WireframeBoxReveal>
        </div>

        <div className="mt-5 flex justify-end">
          <WireframeBoxReveal
            persona="Nora"
            label="work-all-projects"
            active={sec04Active}
            skipImmediately={skipSec04}
            isMobile={isMobile}
            delayMs={720}
            durationMs={480}
          >
            <Link
              href="/projects"
              onMouseEnter={() =>
                emitMotionEvent("hover-tick", { label: "home-all-projects" })
              }
              onClick={() =>
                emitMotionEvent("nav-switch", { label: "home-all-projects" })
              }
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] px-4 py-2 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 hover:border-amber-400/70 transition-colors"
            >
              <span>ALL PROJECTS</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </WireframeBoxReveal>
        </div>
      </section>

      <SectionDivider />

      {/* Section 05: Education & Certifications */}
      <section
        id="section-education"
        ref={sec05Ref}
        data-intro-target="education"
        className="px-4 sm:px-6 py-8 sm:py-9"
      >
        <SectionHeader
          index="05"
          title="EDUCATION & CERTIFICATIONS"
          subtitle="Academic foundation in Computer Science and verified NPTEL coursework."
          cursorPersona="Tara"
          subtitlePersona="Rory"
          active={sec05Active}
          skipImmediately={skipSec05}
          isMobile={isMobile}
        />

        <WireframeBoxReveal
          persona="Mira"
          label="education-table"
          active={sec05Active}
          skipImmediately={skipSec05}
          isMobile={isMobile}
          delayMs={140}
          durationMs={650}
        >
          <div className="space-y-6">
            <div className="rounded-xl border border-white/[0.08] bg-[#101014] divide-y divide-white/[0.08]">
              {PORTFOLIO.education.map((edu) => (
                <div
                  key={edu.institution}
                  className="p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-[15px] font-medium text-[#F4F4F5]">
                      {edu.institution}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#A1A1AA]">{edu.degree}</p>
                    <p className="mt-1 font-mono text-xs text-amber-300/90">
                      {edu.detail}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#63636E] shrink-0 sm:text-right">
                    {edu.period}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-2.5">
                NPTEL CERTIFICATIONS
              </h3>
              <div className="rounded-xl border border-white/[0.08] bg-[#101014] divide-y divide-white/[0.08]">
                {PORTFOLIO.certifications.map((cert) => (
                  <div
                    key={cert.title}
                    className="px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-[#F4F4F5] truncate">
                        {cert.title}
                      </p>
                      <p className="font-mono text-[11px] text-[#63636E]">
                        {cert.issuer}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#63636E] shrink-0">
                      {cert.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </WireframeBoxReveal>
      </section>

      <SectionDivider />

      {/* Section 06: Connect & Contact */}
      <ContactSection
        sectionRef={sec06Ref}
        active={sec06Active}
        skipImmediately={skipSec06}
        isMobile={isMobile}
      />

      <Footer />
    </div>
  );
}
