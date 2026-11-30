"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";

interface EnvironmentSnapshot {
  hydrated: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}

const SERVER_ENV_SNAPSHOT: EnvironmentSnapshot = {
  hydrated: false,
  reducedMotion: false,
  isMobile: false,
};

let envSnapshot: EnvironmentSnapshot = { ...SERVER_ENV_SNAPSHOT };
let envInitialized = false;
const envListeners = new Set<() => void>();

function readReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readIsMobile(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 640;
}

function ensureEnvInitialized() {
  if (envInitialized || typeof window === "undefined") return;
  envInitialized = true;
  envSnapshot = {
    hydrated: true,
    reducedMotion: readReducedMotion(),
    isMobile: readIsMobile(),
  };
}

function subscribeEnv(listener: () => void): () => void {
  ensureEnvInitialized();
  envListeners.add(listener);

  if (typeof window !== "undefined") {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnv = () => {
      const nextReduced = mq.matches;
      const nextMobile = readIsMobile();
      if (
        nextReduced !== envSnapshot.reducedMotion ||
        nextMobile !== envSnapshot.isMobile
      ) {
        envSnapshot = {
          hydrated: true,
          reducedMotion: nextReduced,
          isMobile: nextMobile,
        };
        for (const l of envListeners) l();
      }
    };

    mq.addEventListener("change", updateEnv);
    window.addEventListener("resize", updateEnv);

    return () => {
      envListeners.delete(listener);
      mq.removeEventListener("change", updateEnv);
      window.removeEventListener("resize", updateEnv);
    };
  }

  return () => {
    envListeners.delete(listener);
  };
}

function getEnvSnapshot(): EnvironmentSnapshot {
  ensureEnvInitialized();
  return envSnapshot;
}

function getServerEnvSnapshot(): EnvironmentSnapshot {
  return SERVER_ENV_SNAPSHOT;
}

export interface IntroContextValue {
  hydrated: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  hasEnteredSite: boolean;
  hasHeroCompleted: boolean;
  hasSkipped: boolean;
  hasUserScrolled: boolean;
  tourTargetSection: number;
  replayKey: number;
  builtSections: Record<string, boolean>;
  heroPlaying: boolean;
  enterSite: () => void;
  completeHeroIntro: () => void;
  skipAllIntro: () => void;
  markSectionBuilt: (sectionId: string) => void;
  revealUpToSection: (sectionNumber: number) => void;
  replayIntro: () => void;
}

const IntroContext = createContext<IntroContextValue | null>(null);

export function IntroProvider({ children }: { children: ReactNode }) {
  const env = useSyncExternalStore(
    subscribeEnv,
    getEnvSnapshot,
    getServerEnvSnapshot
  );

  const [hasEnteredSite, setHasEnteredSite] = useState(false);
  const [hasHeroCompleted, setHasHeroCompleted] = useState(false);
  const [hasSkipped, setHasSkipped] = useState(false);
  const [hasUserScrolled, setHasUserScrolled] = useState(false);
  const [tourTargetSection, setTourTargetSection] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [builtSections, setBuiltSections] = useState<Record<string, boolean>>(
    {}
  );

  const router = useRouter();
  const pathname = usePathname();

  const heroPlaying =
    env.hydrated &&
    hasEnteredSite &&
    !env.reducedMotion &&
    !hasHeroCompleted &&
    !hasSkipped &&
    pathname === "/";

  const enterSite = useCallback(() => {
    setHasEnteredSite(true);
  }, []);

  // Lock page scrolling cleanly while Waking Hit pre-entry gate is active
  useEffect(() => {
    if (typeof document === "undefined" || hasEnteredSite) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [hasEnteredSite]);

  // Track real user scroll (> 18px) to strictly gate Sections 01-06
  useEffect(() => {
    if (!env.hydrated || pathname !== "/") return;

    const checkScroll = () => {
      if (window.scrollY > 18) {
        setHasUserScrolled(true);
      }
    };

    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [env.hydrated, pathname, replayKey]);

  const completeHeroIntro = useCallback(() => {
    setHasHeroCompleted(true);
  }, []);

  const skipAllIntro = useCallback(() => {
    setHasSkipped(true);
    setHasHeroCompleted(true);
    setHasUserScrolled(true);
    setBuiltSections({
      "01": true,
      "02": true,
      "03": true,
      "04": true,
      "05": true,
      "06": true,
    });
  }, []);

  const markSectionBuilt = useCallback((sectionId: string) => {
    setBuiltSections((prev) =>
      prev[sectionId] ? prev : { ...prev, [sectionId]: true }
    );
  }, []);

  const revealUpToSection = useCallback((sectionNumber: number) => {
    setHasHeroCompleted(true);
    if (sectionNumber > 0) {
      setHasUserScrolled(true);
      setTourTargetSection((prev) => Math.max(prev, sectionNumber));
    }
  }, []);

  const replayIntro = useCallback(() => {
    setHasHeroCompleted(false);
    setHasSkipped(false);
    setHasUserScrolled(false);
    setTourTargetSection(0);
    setBuiltSections({});
    setReplayKey((prev) => prev + 1);

    if (pathname !== "/") {
      router.push("/");
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pathname, router]);

  // Global click or Escape skip while hero intro is actively playing
  useEffect(() => {
    if (!heroPlaying) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        skipAllIntro();
      }
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        (target.closest("[data-sound-toggle]") ||
          target.closest("[data-hit-assistant]") ||
          target.closest("[data-tour-trigger]"))
      ) {
        return;
      }
      skipAllIntro();
    };

    const armTimer = setTimeout(() => {
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("click", handleClick);
    }, 150);

    return () => {
      clearTimeout(armTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleClick);
    };
  }, [heroPlaying, replayKey, skipAllIntro]);

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider
        value={{
          hydrated: env.hydrated,
          reducedMotion: env.reducedMotion,
          isMobile: env.isMobile,
          hasEnteredSite,
          hasHeroCompleted: env.reducedMotion || hasHeroCompleted,
          hasSkipped: env.reducedMotion || hasSkipped,
          hasUserScrolled: env.reducedMotion || hasUserScrolled,
          tourTargetSection,
          replayKey,
          builtSections,
          heroPlaying,
          enterSite,
          completeHeroIntro,
          skipAllIntro,
          markSectionBuilt,
          revealUpToSection,
          replayIntro,
        }}
      >
        {children}

        {heroPlaying ? (
          <div className="fixed bottom-4 right-4 z-50 pointer-events-none">
            <button
              type="button"
              onClick={skipAllIntro}
              className="pointer-events-auto font-mono text-[10px] uppercase tracking-[0.14em] px-3 py-1.5 rounded-full border border-white/15 bg-[#0B0B0E]/90 backdrop-blur-md text-[#A1A1AA] hover:text-amber-300 hover:border-amber-500/45 shadow-lg transition-colors cursor-pointer"
            >
              CLICK ANYWHERE OR ESC TO SKIP
            </button>
          </div>
        ) : null}
      </IntroContext.Provider>
    </MotionConfig>
  );
}

export function useIntro(): IntroContextValue {
  const ctx = useContext(IntroContext);
  if (!ctx) {
    throw new Error("useIntro must be used within an IntroProvider");
  }
  return ctx;
}
