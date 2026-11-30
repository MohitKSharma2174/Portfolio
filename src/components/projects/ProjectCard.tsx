"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ExternalLink, Layers } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import type { ProjectItem } from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { WireframeBoxReveal } from "@/components/motion/WireframeBoxReveal";
import { CursorTypewriter } from "@/components/motion/CursorTypewriter";
import type { CursorPersonaName } from "@/components/motion/FigmaCursor";
import { ACCENT_TOKENS } from "./accentStyles";
import { ProjectPreviewFrame } from "./ProjectPreviewFrame";

interface ProjectCardProps {
  project: ProjectItem;
  onOpenCaseStudy: (project: ProjectItem) => void;
  bannerPersona?: CursorPersonaName;
  titlePersona?: CursorPersonaName;
  active?: boolean;
  skipImmediately?: boolean;
  isMobile?: boolean;
}

export function ProjectCard({
  project,
  onOpenCaseStudy,
  bannerPersona = "Kai",
  titlePersona = "Mira",
  active = true,
  skipImmediately = true,
  isMobile = false,
}: ProjectCardProps) {
  const accent = ACCENT_TOKENS[project.accentColor];
  const hasLiveUrl = project.liveUrl.trim().length > 0;
  const [revealMeta, setRevealMeta] = useState(skipImmediately);

  useEffect(() => {
    if (skipImmediately) {
      const raf = requestAnimationFrame(() => setRevealMeta(true));
      return () => cancelAnimationFrame(raf);
    }

    if (!active) return;

    const timer = setTimeout(
      () => setRevealMeta(true),
      isMobile ? 280 : 360
    );
    return () => clearTimeout(timer);
  }, [active, skipImmediately, isMobile]);

  const showCardShell = skipImmediately || active;
  const showMeta = skipImmediately || revealMeta;

  return (
    <div
      className={
        showCardShell
          ? "opacity-100 transition-opacity duration-150"
          : "opacity-0 pointer-events-none select-none"
      }
    >
      <SpotlightCard>
        <article
          data-project-card={project.slug}
          onMouseEnter={() =>
            emitMotionEvent("hover-tick", {
              label: `project-card-${project.slug}`,
            })
          }
          onClick={() => onOpenCaseStudy(project)}
          className={`group rounded-xl border border-white/[0.08] bg-[#101014] p-4 sm:p-5 transition-colors cursor-pointer ${accent.borderHover}`}
        >
          {/* 1. Preview Banner (Figma wireframe box reveal) */}
          <WireframeBoxReveal
            persona={bannerPersona}
            label={`project-banner-${project.slug}`}
            active={active}
            skipImmediately={skipImmediately}
            isMobile={isMobile}
            delayMs={0}
            durationMs={580}
          >
            <ProjectPreviewFrame project={project} />
          </WireframeBoxReveal>

          {/* 2. Header Row: Name + Role/Date + Live Status Badge */}
          <div className="mt-4 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CursorTypewriter
                  as="h2"
                  text={project.title}
                  persona={titlePersona}
                  speed="heading"
                  msPerChar={24}
                  active={active}
                  skipImmediately={skipImmediately}
                  isMobile={isMobile}
                  delayMs={80}
                  className="text-lg sm:text-xl font-semibold tracking-tight text-[#F4F4F5] group-hover:text-amber-300 transition-colors"
                />
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300 transition-opacity duration-200 ${
                    showMeta ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {project.status}
                </span>
              </div>
              <p
                className={`mt-1 font-mono text-xs text-[#63636E] transition-opacity duration-200 ${
                  showMeta ? "opacity-100" : "opacity-0"
                }`}
              >
                {project.role} · {project.date}
              </p>
            </div>
          </div>

          {/* 3. Single-Line Concise Summary */}
          <p
            className={`mt-3 text-sm leading-relaxed text-[#A1A1AA] line-clamp-1 transition-opacity duration-200 ${
              showMeta ? "opacity-100" : "opacity-0"
            }`}
          >
            {project.oneLiner}
          </p>

          {/* 4. Action Row (Strictly 3 Buttons: LIVE, GITHUB, CASE STUDY) */}
          <div
            className={`mt-5 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 transition-opacity duration-200 ${
              showMeta ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              {hasLiveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() =>
                    emitMotionEvent("hover-tick", {
                      label: `project-live-${project.slug}`,
                    })
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    emitMotionEvent("nav-switch", {
                      label: `project-live-${project.slug}`,
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-md border transition-colors ${accent.badge} hover:brightness-110`}
                >
                  <span>LIVE</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ) : (
                <span
                  title="Deployment URL pending"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-md border border-white/[0.08] bg-[#141419] text-[#63636E] cursor-not-allowed select-none"
                >
                  <span>LIVE · LOCAL</span>
                </span>
              )}

              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() =>
                    emitMotionEvent("hover-tick", {
                      label: `project-github-${project.slug}`,
                    })
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    emitMotionEvent("nav-switch", {
                      label: `project-github-${project.slug}`,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-md border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.18] transition-colors"
                >
                  <GitHubIcon className="w-3 h-3" aria-hidden="true" />
                  <span>GITHUB</span>
                </a>
              ) : null}
            </div>

            <button
              type="button"
              onMouseEnter={() =>
                emitMotionEvent("hover-tick", {
                  label: `project-case-${project.slug}`,
                })
              }
              onClick={(e) => {
                e.stopPropagation();
                onOpenCaseStudy(project);
              }}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-md border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 hover:border-amber-400/70 transition-colors cursor-pointer"
            >
              <Layers className="w-3 h-3" aria-hidden="true" />
              <span>CASE STUDY</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </article>
      </SpotlightCard>
    </div>
  );
}
