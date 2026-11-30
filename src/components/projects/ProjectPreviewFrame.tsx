"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProjectItem } from "@/data/portfolio";
import { ACCENT_TOKENS } from "./accentStyles";

interface ProjectPreviewFrameProps {
  project: ProjectItem;
  compact?: boolean;
}

export function ProjectPreviewFrame({
  project,
  compact = false,
}: ProjectPreviewFrameProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const accent = ACCENT_TOKENS[project.accentColor];
  const primaryScreenshot =
    project.screenshots && project.screenshots.length > 0 && !imageFailed
      ? project.screenshots[0]
      : null;

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-white/[0.08] bg-[#0B0B0F] ${
        compact ? "h-36 sm:h-full sm:min-h-[144px]" : "h-48 sm:h-60"
      }`}
    >
      {/* Subtle blueprint grid backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 blueprint-dot-grid opacity-35"
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-br ${accent.glow}`}
      />

      {primaryScreenshot ? (
        <Image
          src={primaryScreenshot.src}
          alt={primaryScreenshot.alt}
          fill
          sizes="(max-width: 640px) 100vw, 680px"
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <ProjectWireframeMockup slug={project.slug} compact={compact} />
      )}
    </div>
  );
}

function ProjectWireframeMockup({
  slug,
  compact,
}: {
  slug: ProjectItem["slug"];
  compact: boolean;
}) {
  if (slug === "aarc") {
    return (
      <div
        aria-hidden="true"
        className="relative z-10 h-full w-full p-3 sm:p-4 flex flex-col justify-between font-mono"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400/80" />
            <span className="text-[9px] tracking-widest uppercase text-[#A1A1AA]">
              AARC // READER
            </span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded border border-amber-500/40 bg-amber-500/10 text-amber-300">
            ELI5 ON
          </span>
        </div>

        <div className="grid grid-cols-12 gap-2.5 my-auto py-2">
          <div className="col-span-8 space-y-1.5">
            <div className="h-2 w-4/5 rounded bg-white/15" />
            <div className="h-1.5 w-full rounded bg-white/[0.08]" />
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1/2 rounded bg-amber-400/40" />
              <div className="h-1.5 w-1/3 rounded bg-white/[0.08]" />
            </div>
            {!compact && (
              <div className="h-1.5 w-3/4 rounded bg-white/[0.06]" />
            )}
          </div>
          <div className="col-span-4 rounded border border-amber-500/25 bg-[#121218] p-1.5 space-y-1">
            <div className="text-[8px] text-amber-300 tracking-wider">
              VAULT
            </div>
            <div className="h-1 w-full rounded bg-white/15" />
            <div className="h-1 w-2/3 rounded bg-white/10" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.06] text-[9px] text-[#63636E]">
          <span>▶ 1.25x AUDIO</span>
          <div className="flex-1 h-1 rounded-full bg-white/[0.08] overflow-hidden">
            <div className="h-full w-3/5 bg-amber-400/70 rounded-full" />
          </div>
          <span>GROQ</span>
        </div>
      </div>
    );
  }

  if (slug === "workflow") {
    return (
      <div
        aria-hidden="true"
        className="relative z-10 h-full w-full p-3 sm:p-4 flex flex-col justify-between font-mono"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-400/80" />
            <span className="text-[9px] tracking-widest uppercase text-[#A1A1AA]">
              WORKFLOW // HRMS
            </span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded border border-blue-400/35 bg-blue-400/10 text-blue-300">
            RBAC: 4 ROLES
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 my-auto py-2">
          {["EMP", "MGR", "HR", "ADM"].map((role, idx) => (
            <div
              key={role}
              className={`rounded border p-1.5 text-center ${
                idx === 2
                  ? "border-blue-400/45 bg-blue-400/10 text-blue-200"
                  : "border-white/[0.08] bg-[#121218] text-[#63636E]"
              }`}
            >
              <div className="text-[8px] tracking-wider">{role}</div>
              {!compact && (
                <div className="mt-1 h-1 w-full rounded bg-white/10" />
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 rounded border border-white/[0.08] bg-[#121218] px-2 py-1 text-[9px]">
          <span className="text-blue-300">AI COPILOT</span>
          <span className="text-[#63636E] truncate">40+ automated flows</span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative z-10 h-full w-full p-3 sm:p-4 flex flex-col justify-between font-mono"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          <span className="text-[9px] tracking-widest uppercase text-[#A1A1AA]">
            ANVAYA // I18N
          </span>
        </div>
        <span className="text-[9px] px-1.5 py-0.5 rounded border border-emerald-400/35 bg-emerald-400/10 text-emerald-300">
          30+ LANGS
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 my-auto py-2">
        <div className="rounded border border-white/[0.08] bg-[#121218] p-2 space-y-1.5">
          <div className="text-[8px] text-[#63636E]">SRC // GRAMMAR</div>
          <div className="h-1.5 w-4/5 rounded bg-white/15" />
          <div className="h-1.5 w-3/5 rounded bg-emerald-400/40" />
        </div>
        <div className="rounded border border-emerald-400/30 bg-[#101815] p-2 space-y-1.5">
          <div className="text-[8px] text-emerald-300">OUT // TRANSLATE</div>
          <div className="h-1.5 w-full rounded bg-emerald-400/35" />
          <div className="h-1.5 w-2/3 rounded bg-white/15" />
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] text-[#63636E] border-t border-white/[0.06] pt-1.5">
        <span>LATENCY -30%</span>
        <span className="text-emerald-300">100+ REQ</span>
      </div>
    </div>
  );
}
