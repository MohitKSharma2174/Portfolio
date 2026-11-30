"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { emitMotionEvent } from "@/lib/motionEvents";
import type { ProjectItem } from "@/data/portfolio";
import { ACCENT_TOKENS } from "./accentStyles";
import { ProjectPreviewFrame } from "./ProjectPreviewFrame";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  const accent = project ? ACCENT_TOKENS[project.accentColor] : null;
  const hasLiveUrl = project ? project.liveUrl.trim().length > 0 : false;

  return (
    <AnimatePresence>
      {project && accent ? (
        <motion.div
          key={project.slug}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`modal-title-${project.slug}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[660px] max-h-[88vh] overflow-y-auto rounded-xl border border-white/[0.14] bg-[#0E0E12]/95 backdrop-blur-xl shadow-2xl"
          >
            {/* Top header bar */}
            <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#0E0E12]/95 backdrop-blur-md px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#63636E]">
                    CASE FILE // {project.slug.toUpperCase()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {project.status}
                  </span>
                </div>
                <h2
                  id={`modal-title-${project.slug}`}
                  className="mt-1 text-lg sm:text-xl font-semibold tracking-tight text-[#F4F4F5]"
                >
                  {project.title}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-[#63636E]">
                  {project.role} · {project.date}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.18] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-6">
              <ProjectPreviewFrame project={project} />

              <section>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-2">
                  OVERVIEW
                </h3>
                <p className="text-sm leading-relaxed text-[#A1A1AA]">
                  {project.shortSummary}
                </p>
              </section>

              <section>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-2.5">
                  KEY ENGINEERING HIGHLIGHTS
                </h3>
                <ul className="space-y-2">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A1A1AA]"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${accent.dot}`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {project.problem ? (
                <section className="rounded-lg border border-white/[0.08] bg-[#121217] p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-1.5">
                    PROBLEM
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    {project.problem}
                  </p>
                </section>
              ) : null}

              {project.architecture ? (
                <section className="rounded-lg border border-white/[0.08] bg-[#121217] p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-1.5">
                    ARCHITECTURE
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    {project.architecture}
                  </p>
                </section>
              ) : null}

              {project.metrics && project.metrics.length > 0 ? (
                <section className="rounded-lg border border-white/[0.08] bg-[#121217] p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-2">
                    METRICS
                  </h3>
                  <ul className="space-y-1.5">
                    {project.metrics.map((metric) => (
                      <li
                        key={metric}
                        className="font-mono text-xs text-[#F4F4F5]"
                      >
                        · {metric}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63636E] mb-2.5">
                  TECH STACK
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-xs px-2.5 py-1 rounded-md border border-white/10 bg-[#141419] text-[#A1A1AA]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>

              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {hasLiveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() =>
                        emitMotionEvent("hover-tick", {
                          label: `modal-live-${project.slug}`,
                        })
                      }
                      onClick={() =>
                        emitMotionEvent("nav-switch", {
                          label: `modal-live-${project.slug}`,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-3.5 py-2 rounded-md border transition-colors ${accent.badge} hover:brightness-110`}
                    >
                      <span>OPEN LIVE DEMO</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-3.5 py-2 rounded-md border border-white/[0.08] bg-[#141419] text-[#63636E] cursor-not-allowed">
                      LIVE DEMO PENDING
                    </span>
                  )}

                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() =>
                        emitMotionEvent("hover-tick", {
                          label: `modal-github-${project.slug}`,
                        })
                      }
                      onClick={() =>
                        emitMotionEvent("nav-switch", {
                          label: `modal-github-${project.slug}`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-3.5 py-2 rounded-md border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.18] transition-colors"
                    >
                      <GitHubIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>GITHUB</span>
                    </a>
                  ) : null}
                </div>

                <button
                  type="button"
                  onMouseEnter={() =>
                    emitMotionEvent("hover-tick", { label: "modal-close-btn" })
                  }
                  onClick={onClose}
                  className="font-mono text-xs uppercase tracking-wider px-3 py-2 rounded-md border border-white/10 text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.18] transition-colors cursor-pointer"
                >
                  ESC TO CLOSE
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
