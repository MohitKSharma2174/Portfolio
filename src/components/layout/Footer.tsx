"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";

export function Footer() {
  const { profile } = PORTFOLIO;

  const handleBackToTop = () => {
    emitMotionEvent("nav-switch", { label: "back-to-top" });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer
      id="section-footer"
      className="border-t border-white/[0.08] px-4 sm:px-6 py-6 bg-[#08080A]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="font-mono text-[11px] text-[#63636E] tracking-wide">
          © 2026 {profile.name}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={`mailto:${profile.email}`}
            className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA] hover:text-amber-300 transition-colors"
          >
            Email
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA] hover:text-amber-300 transition-colors"
          >
            GitHub
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA] hover:text-amber-300 transition-colors"
          >
            LinkedIn
          </a>

          <span className="text-white/10 select-none" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded border border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-amber-300 hover:border-amber-500/45 transition-colors cursor-pointer"
          >
            <ArrowUp className="w-3 h-3" aria-hidden="true" />
            <span>BACK TO TOP</span>
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/[0.04] flex items-center justify-between text-[10px] font-mono text-[#63636E]">
        <span>SYS.BLUEPRINT // PHASE 4</span>
        <Link href="/projects" className="hover:text-[#A1A1AA] transition-colors">
          ARCHIVE INDEX ({PORTFOLIO.projects.length})
        </Link>
      </div>
    </footer>
  );
}
