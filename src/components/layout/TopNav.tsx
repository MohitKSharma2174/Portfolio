"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { emitMotionEvent } from "@/lib/motionEvents";
import { useSound } from "@/components/sound/SoundProvider";

const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "PROJECTS", href: "/projects" },
] as const;

export function TopNav() {
  const pathname = usePathname();
  const { hydrated, isSoundEnabled, isUnlocked, toggleSound } = useSound();

  const isMuted = hydrated && !isSoundEnabled;
  const isUnlockedActive = hydrated && isSoundEnabled && isUnlocked;

  const soundTitle = isMuted
    ? "Sound off — click to unmute"
    : isUnlockedActive
      ? "Sound on — click to mute"
      : "Sound on — click to unlock or mute";

  return (
    <header className="relative z-20 flex items-center justify-between px-4 sm:px-6 pt-16 sm:pt-5 pb-2">
      <nav
        aria-label="Primary"
        className="w-full flex items-center justify-between gap-2"
      >
        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#101014] border border-white/[0.08]">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  if (!isActive) {
                    emitMotionEvent("nav-switch", {
                      href: item.href,
                      label: item.label,
                    });
                  }
                }}
                className={`relative font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase px-2.5 sm:px-3 py-1 rounded-md transition-colors ${
                  isActive
                    ? "text-amber-300"
                    : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="top-nav-active-pill"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-md border border-amber-500/50 bg-amber-500/10"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          data-sound-toggle="true"
          data-sound-unlocked={isUnlockedActive ? "true" : "false"}
          onClick={() => void toggleSound()}
          title={soundTitle}
          aria-label={soundTitle}
          aria-pressed={!isMuted}
          className={`relative inline-flex items-center justify-center h-7 w-7 sm:h-8 sm:w-8 rounded-lg border transition-colors cursor-pointer ${
            isMuted
              ? "border-white/10 bg-[#101014] text-zinc-500 hover:text-[#A1A1AA] hover:border-white/[0.18]"
              : "border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 hover:border-amber-400/70"
          }`}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </nav>
    </header>
  );
}
