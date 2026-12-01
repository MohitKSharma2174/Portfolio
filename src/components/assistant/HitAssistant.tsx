"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  Phone,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import {
  HIT_QA_ENTRIES,
  SECTION_META,
  SURPRISE_FACTS,
  TOUR_STEPS,
  answerHitQuery,
  type HitActionChip,
  type HomeSectionId,
  type SectionRouteId,
} from "@/data/hitKnowledge";
import {
  emitMotionEvent,
  subscribeMotionEvent,
} from "@/lib/motionEvents";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { LinkedInIcon } from "@/components/icons/LinkedInIcon";
import { useIntro } from "@/components/motion/IntroContext";
import { HitEyes, type HitMood } from "./HitEyes";

type HitMode = "idle" | "hover" | "tour" | "ask" | "wrap";
type WrapTab = "summary" | "contact" | "surprise";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  actions?: HitActionChip[];
}

const HOME_SECTION_ORDER: HomeSectionId[] = [
  "section-hero",
  "section-intro",
  "section-github",
  "section-skills",
  "section-work",
  "section-education",
  "section-contact",
  "section-footer",
];

const RING_RADIUS = 7.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const DIZZY_LINES = [
  "Whoa, easy!",
  "Hey, I'm bolted to the blueprint!",
  "My pixels are spinning...",
  "Still less dizzy than debugging CORS.",
] as const;

const WAKE_LINES = [
  "Wasn't sleeping, just compiling.",
  "Wide awake. Probably.",
] as const;

const POKE_LINES = [
  "Hey.",
  "Watch the lenses.",
  "Those are calibrated.",
  "Keep poking and I'll explain C++ pointers.",
  "Okay fine, you win.",
] as const;

const SPARK_DOTS = [
  { angle: 0, color: "#F59E0B", size: 4 },
  { angle: 45, color: "#FB7185", size: 3 },
  { angle: 90, color: "#F59E0B", size: 3.5 },
  { angle: 135, color: "#FB7185", size: 4 },
  { angle: 180, color: "#F59E0B", size: 3 },
  { angle: 225, color: "#FB7185", size: 4 },
  { angle: 270, color: "#F59E0B", size: 3.5 },
  { angle: 315, color: "#FB7185", size: 3 },
] as const;

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: "hit-greeting",
    role: "assistant",
    text: "Ask me anything about Mohit's projects, skills, or background—or tap a question below.",
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function HitAssistant() {
  const pathname = usePathname();
  const router = useRouter();
  const { completeHeroIntro, revealUpToSection, isMobile, hasEnteredSite } =
    useIntro();

  const [mode, setMode] = useState<HitMode>("idle");
  const [activeSectionId, setActiveSectionId] = useState<SectionRouteId>(() =>
    pathname.startsWith("/projects") ? "projects-page" : "section-hero"
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentScrollY, setCurrentScrollY] = useState(0);
  const [isAtBottom, setIsAtBottom] = useState(false);

  // Tour state
  const [tourIndex, setTourIndex] = useState(0);
  const [tourFinishHappy, setTourFinishHappy] = useState(false);

  // Ask drawer state
  const [isAskExpanded, setIsAskExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [queryInput, setQueryInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Wrap nudge & live telemetry state
  const [wrapTab, setWrapTab] = useState<WrapTab>("summary");
  const [factIndex, setFactIndex] = useState(0);
  const [statLineIndex, setStatLineIndex] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [scrolledMeters, setScrolledMeters] = useState(0);
  const [blinkCount, setBlinkCount] = useState(0);

  // Phase 4.5 interactive overrides while in idle mode
  const [isDragging, setIsDragging] = useState(false);
  const [dragLag, setDragLag] = useState({ x: 0, y: 0 });
  const [dizzyLine, setDizzyLine] = useState<string | null>(null);
  const [isSleeping, setIsSleeping] = useState(false);
  const [wakeToastLine, setWakeToastLine] = useState<string | null>(null);
  const [pokedLine, setPokedLine] = useState<string | null>(null);
  const [gforceState, setGforceState] = useState<{
    speed: number;
    dir: "up" | "down";
  } | null>(null);
  const [isHeartActive, setIsHeartActive] = useState(false);
  const [sparkBurstKey, setSparkBurstKey] = useState(0);
  const [justCopied, setJustCopied] = useState(false);

  // Refs for timers, drag/shake disambiguation, and wrap once-per-load
  const hasShownWrapThisLoadRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const hoverOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmaticScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const isProgrammaticScrollRef = useRef(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const thinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dizzyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pokeResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gforceClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const heartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pendingTourStartRef = useRef(false);
  const startTourRef = useRef<() => void>(() => { });
  const totalScrollPxRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const lastScrollTsRef = useRef(0);
  const modeRef = useRef<HitMode>("idle");

  const lastActivityRef = useRef(0);
  const lastActivityWriteRef = useRef(0);
  const isSleepingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isHoveringEyesRef = useRef(false);
  const isPokedRef = useRef(false);
  const hasOverrideBlockingSleepRef = useRef(false);

  const hasMovedPastDragRef = useRef(false);
  const postDragCooldownUntilRef = useRef(0);
  const shookRef = useRef(false);
  const lastVelSignRef = useRef({ x: 0, y: 0 });
  const reversalTimesRef = useRef<number[]>([]);
  const dizzyIndexRef = useRef(0);
  const wakeIndexRef = useRef(0);
  const pokeCountRef = useRef(0);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    isSleepingRef.current = isSleeping;
  }, [isSleeping]);

  useEffect(() => {
    isDraggingRef.current = isDragging;
  }, [isDragging]);

  useEffect(() => {
    isPokedRef.current = Boolean(pokedLine);
    hasOverrideBlockingSleepRef.current = Boolean(
      isHeartActive || dizzyLine || pokedLine || gforceState || wakeToastLine
    );
  }, [isHeartActive, dizzyLine, pokedLine, gforceState, wakeToastLine]);

  const clearIdleOverrides = useCallback(() => {
    setIsSleeping(false);
    setWakeToastLine(null);
    setGforceState(null);
    setPokedLine(null);
    setDizzyLine(null);
  }, []);

  const enterMode = useCallback(
    (nextMode: HitMode) => {
      if (nextMode !== "idle") {
        clearIdleOverrides();
      }
      setMode(nextMode);
    },
    [clearIdleOverrides]
  );

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      if (hoverOpenTimerRef.current) clearTimeout(hoverOpenTimerRef.current);
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
      if (programmaticScrollTimerRef.current)
        clearTimeout(programmaticScrollTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (thinkTimerRef.current) clearTimeout(thinkTimerRef.current);
      if (dizzyTimerRef.current) clearTimeout(dizzyTimerRef.current);
      if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
      if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
      if (pokeResetTimerRef.current) clearTimeout(pokeResetTimerRef.current);
      if (gforceClearTimerRef.current)
        clearTimeout(gforceClearTimerRef.current);
      if (heartTimerRef.current) clearTimeout(heartTimerRef.current);
    };
  }, []);

  // Track visible dwell time (1s tick while tab is visible, paused until Waking Hit completes)
  useEffect(() => {
    if (!hasEnteredSite) return;
    const interval = setInterval(() => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "visible"
      ) {
        setSessionSeconds((s) => s + 1);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [hasEnteredSite]);

  // Observe #section-footer on / so isAtBottom stays reactive even while sitting still
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (pathname !== "/") {
      const raf = requestAnimationFrame(() => setIsAtBottom(false));
      return () => cancelAnimationFrame(raf);
    }

    const footer = document.getElementById("section-footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const nearBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 120;
          setIsAtBottom(entry.isIntersecting || nearBottom);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  // Dedicated Wrap trigger effect: triggers once per refresh even when sitting completely still
  useEffect(() => {
    if (
      pathname !== "/" ||
      hasShownWrapThisLoadRef.current ||
      mode !== "idle" ||
      !isAtBottom ||
      sessionSeconds < 15
    ) {
      return;
    }

    const raf = requestAnimationFrame(() => {
      if (hasShownWrapThisLoadRef.current || modeRef.current !== "idle") return;
      hasShownWrapThisLoadRef.current = true;
      clearIdleOverrides();
      emitMotionEvent("nav-switch", { label: "hit-wrap-auto" });
      setWrapTab("summary");
      setStatLineIndex(0);
      setMode("wrap");
    });

    return () => cancelAnimationFrame(raf);
  }, [isAtBottom, sessionSeconds, mode, pathname, clearIdleOverrides]);

  // Cycle rotating wrap stat lines every 4.5s while in wrap summary
  useEffect(() => {
    if (mode !== "wrap" || wrapTab !== "summary") return;
    const interval = setInterval(() => {
      setStatLineIndex((prev) => (prev + 1) % 5);
    }, 4500);
    return () => clearInterval(interval);
  }, [mode, wrapTab]);

  // Auto-scroll message thread when new messages arrive
  useEffect(() => {
    if (mode === "ask" && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isThinking, mode]);

  // Subscribe to email-copied & back-to-top motion events
  useEffect(() => {
    return subscribeMotionEvent((type, payload) => {
      if (type === "email-copied") {
        setIsSleeping(false);
        setWakeToastLine(null);
        setIsHeartActive(true);
        setSparkBurstKey((k) => k + 1);
        if (heartTimerRef.current) clearTimeout(heartTimerRef.current);
        heartTimerRef.current = setTimeout(() => {
          setIsHeartActive(false);
        }, 2400);
      } else if (type === "nav-switch" && payload?.label === "back-to-top") {
        isProgrammaticScrollRef.current = true;
        setGforceState(null);
        if (programmaticScrollTimerRef.current) {
          clearTimeout(programmaticScrollTimerRef.current);
        }
        programmaticScrollTimerRef.current = setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 1000);
      } else if (type === "start-tour") {
        startTourRef.current();
      }
    });
  }, []);

  const recordUserActivity = useCallback(() => {
    const now = Date.now();
    if (now - lastActivityWriteRef.current < 250 && !isSleepingRef.current) {
      return;
    }
    lastActivityWriteRef.current = now;
    lastActivityRef.current = now;

    if (isSleepingRef.current && modeRef.current === "idle") {
      setIsSleeping(false);
      emitMotionEvent("hit-wake");
      const line = WAKE_LINES[wakeIndexRef.current % WAKE_LINES.length];
      wakeIndexRef.current += 1;
      setWakeToastLine(line);
      if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
      wakeTimerRef.current = setTimeout(() => {
        setWakeToastLine(null);
      }, 2200);
    }
  }, []);

  // Track user activity (throttled 250ms) and manage 10s idle sleep + wake toast (paused behind gate)
  useEffect(() => {
    if (typeof window === "undefined" || !hasEnteredSite) return;
    lastActivityRef.current = Date.now();

    const sleepInterval = setInterval(() => {
      if (
        modeRef.current !== "idle" ||
        isDraggingRef.current ||
        hasOverrideBlockingSleepRef.current ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      if (!isSleepingRef.current && Date.now() - lastActivityRef.current >= 10_000) {
        setIsSleeping(true);
        emitMotionEvent("hit-sleep");
      }
    }, 500);

    window.addEventListener("pointermove", recordUserActivity, { passive: true });
    window.addEventListener("pointerdown", recordUserActivity, { passive: true });
    window.addEventListener("keydown", recordUserActivity, { passive: true });
    window.addEventListener("wheel", recordUserActivity, { passive: true });
    window.addEventListener("touchstart", recordUserActivity, { passive: true });

    return () => {
      clearInterval(sleepInterval);
      window.removeEventListener("pointermove", recordUserActivity);
      window.removeEventListener("pointerdown", recordUserActivity);
      window.removeEventListener("keydown", recordUserActivity);
      window.removeEventListener("wheel", recordUserActivity);
      window.removeEventListener("touchstart", recordUserActivity);
    };
  }, [hasEnteredSite, recordUserActivity]);

  // Track scroll progress, active section label, scrolled metres, isAtBottom, and G-force speed
  useEffect(() => {
    if (typeof window === "undefined") return;
    lastScrollYRef.current = window.scrollY;
    lastScrollTsRef.current = performance.now();

    const updateMetrics = (fromScrollEvent = false) => {
      const scrollY = window.scrollY;
      const now = performance.now();
      const viewHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, docHeight - viewHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      const rawDelta = scrollY - lastScrollYRef.current;
      const absDelta = Math.abs(rawDelta);
      const dtSec = Math.max(0.016, (now - lastScrollTsRef.current) / 1000);

      lastScrollYRef.current = scrollY;
      lastScrollTsRef.current = now;

      if (absDelta < 1600) {
        totalScrollPxRef.current += absDelta;
        setScrolledMeters(
          Number((totalScrollPxRef.current / 3780).toFixed(1))
        );
      }

      setCurrentScrollY(scrollY);
      setScrollProgress(progress);

      if (fromScrollEvent && !isProgrammaticScrollRef.current && absDelta > 0) {
        recordUserActivity();
      }

      // G-force high-speed scroll detection (idle mode only, non-programmatic)
      if (
        fromScrollEvent &&
        modeRef.current === "idle" &&
        !isProgrammaticScrollRef.current &&
        absDelta > 0
      ) {
        const pxPerSec = absDelta / dtSec;
        if (pxPerSec >= 1800) {
          if (gforceClearTimerRef.current) {
            clearTimeout(gforceClearTimerRef.current);
          }
          setGforceState({
            speed: Math.round(pxPerSec),
            dir: rawDelta >= 0 ? "down" : "up",
          });
          // Also arm decay timer so stopping abruptly still clears after 420ms
          gforceClearTimerRef.current = setTimeout(() => {
            gforceClearTimerRef.current = null;
            setGforceState(null);
          }, 420);
        } else if (pxPerSec < 900) {
          if (!gforceClearTimerRef.current) {
            gforceClearTimerRef.current = setTimeout(() => {
              gforceClearTimerRef.current = null;
              setGforceState(null);
            }, 420);
          }
        }
      }

      if (pathname.startsWith("/projects")) {
        setActiveSectionId("projects-page");
        setIsAtBottom(false);
        return;
      }

      const nearBottom = viewHeight + scrollY >= docHeight - 120;
      const footerEl = document.getElementById("section-footer");
      const footerVisible = footerEl
        ? footerEl.getBoundingClientRect().top <= viewHeight - 10
        : false;
      setIsAtBottom(nearBottom || footerVisible);

      if (scrollY < 40) {
        setActiveSectionId("section-hero");
      } else {
        const threshold = viewHeight * 0.38;
        let current: HomeSectionId = "section-hero";
        for (const id of HOME_SECTION_ORDER) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            current = id;
          }
        }
        const contactEl = document.getElementById("section-contact");
        const contactTop = contactEl
          ? contactEl.getBoundingClientRect().top
          : -1;
        if (scrollY + viewHeight >= docHeight - 40) {
          current =
            contactTop >= viewHeight * 0.22
              ? "section-contact"
              : "section-footer";
        }
        setActiveSectionId(current);
      }

      // Dismiss wrap card smoothly if user scrolls well back up
      if (
        modeRef.current === "wrap" &&
        docHeight > 0 &&
        scrollY + viewHeight < docHeight * 0.65
      ) {
        setMode("idle");
      }
    };

    const onScroll = () => updateMetrics(true);
    const onResize = () => updateMetrics(false);

    const raf = requestAnimationFrame(() => updateMetrics(false));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [pathname, recordUserActivity]);

  const scrollToSection = useCallback(
    (sectionId: HomeSectionId, sectionNumber: number) => {
      revealUpToSection(sectionNumber);
      isProgrammaticScrollRef.current = true;
      setGforceState(null);
      if (programmaticScrollTimerRef.current) {
        clearTimeout(programmaticScrollTimerRef.current);
      }
      programmaticScrollTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 950);

      requestAnimationFrame(() => {
        if (sectionId === "section-hero") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const el = document.getElementById(sectionId);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const clearance = sectionId === "section-footer" ? 260 : 205;
        const targetTop = Math.max(
          0,
          Math.min(maxScroll, window.scrollY + rect.top - clearance)
        );
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      });
    },
    [revealUpToSection]
  );

  // Start pending tour automatically after navigating from /projects -> /
  useEffect(() => {
    if (pathname === "/" && pendingTourStartRef.current) {
      pendingTourStartRef.current = false;
      const raf = requestAnimationFrame(() => {
        setTourIndex(0);
        setTourFinishHappy(false);
        enterMode("tour");
        scrollToSection(
          TOUR_STEPS[0].sectionId,
          TOUR_STEPS[0].sectionNumber
        );
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [pathname, scrollToSection, enterMode]);

  // Collapse tour immediately on manual scroll (wheel, touchmove, scroll keys)
  useEffect(() => {
    if (mode !== "tour") return;

    const handleManualInterrupt = () => {
      if (programmaticScrollTimerRef.current) {
        clearTimeout(programmaticScrollTimerRef.current);
      }
      isProgrammaticScrollRef.current = false;
      setMode("idle");
    };

    const handleKey = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "PageDown" ||
        event.key === "PageUp" ||
        event.key === " "
      ) {
        handleManualInterrupt();
      }
    };

    window.addEventListener("wheel", handleManualInterrupt, { passive: true });
    window.addEventListener("touchmove", handleManualInterrupt, {
      passive: true,
    });
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("wheel", handleManualInterrupt);
      window.removeEventListener("touchmove", handleManualInterrupt);
      window.removeEventListener("keydown", handleKey);
    };
  }, [mode]);

  // Close expanded modes on Escape or outside click (hover / wrap)
  useEffect(() => {
    if (mode === "idle") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        emitMotionEvent("nav-switch", { label: "hit-close" });
        setMode("idle");
      }
    };

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (mode !== "hover" && mode !== "wrap") return;
      const target = event.target;
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        setMode("idle");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDownOutside);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, [mode]);

  const handleCopyEmail = useCallback(async () => {
    emitMotionEvent("nav-switch", { label: "hit-copy-email" });
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(PORTFOLIO.profile.email);
        emitMotionEvent("email-copied", { label: "hit-assistant" });
      } else {
        window.location.assign(`mailto:${PORTFOLIO.profile.email}`);
      }
    } catch {
      window.location.assign(`mailto:${PORTFOLIO.profile.email}`);
    }
    setJustCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setJustCopied(false), 2000);
  }, []);

  const handleStartTour = useCallback(() => {
    if (hoverOpenTimerRef.current) {
      clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    completeHeroIntro();
    emitMotionEvent("nav-switch", { label: "hit-tour-start" });
    if (pathname !== "/") {
      pendingTourStartRef.current = true;
      router.push("/");
      return;
    }
    setTourIndex(0);
    setTourFinishHappy(false);
    enterMode("tour");
    scrollToSection(TOUR_STEPS[0].sectionId, TOUR_STEPS[0].sectionNumber);
  }, [completeHeroIntro, enterMode, pathname, router, scrollToSection]);

  useEffect(() => {
    startTourRef.current = handleStartTour;
  }, [handleStartTour]);

  const handleStepChange = (nextIdx: number) => {
    emitMotionEvent("nav-switch", { label: `hit-tour-step-${nextIdx + 1}` });
    if (nextIdx >= TOUR_STEPS.length) {
      setTourFinishHappy(true);
      setTimeout(() => {
        setTourFinishHappy(false);
        setMode("idle");
      }, 650);
      return;
    }
    if (nextIdx < 0) return;
    setTourIndex(nextIdx);
    const step = TOUR_STEPS[nextIdx];
    scrollToSection(step.sectionId, step.sectionNumber);
  };

  const submitQuestion = useCallback((rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    emitMotionEvent("nav-switch", { label: "hit-ask-send" });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQueryInput("");
    setIsThinking(true);

    if (thinkTimerRef.current) clearTimeout(thinkTimerRef.current);
    thinkTimerRef.current = setTimeout(() => {
      const response = answerHitQuery(trimmed);
      const replyMsg: ChatMessage = {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "assistant",
        text: response.text,
        actions: response.actions,
      };
      setMessages((prev) => [...prev, replyMsg]);
      setIsThinking(false);
      emitMotionEvent("type-char", { persona: "Hit" });
    }, 320);
  }, []);

  const handleOpenAsk = (prefillPrompt?: string) => {
    emitMotionEvent("nav-switch", { label: "hit-ask-open" });
    enterMode("ask");
    if (prefillPrompt) {
      submitQuestion(prefillPrompt);
    }
  };

  const handleAskSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitQuestion(queryInput);
  };

  const handleActionChip = (action: HitActionChip) => {
    emitMotionEvent("nav-switch", { label: action.label });
    if (action.type === "copy-email") {
      void handleCopyEmail();
      return;
    }
    if (action.type === "link") {
      setMode("idle");
      router.push(action.href);
      return;
    }
    if (action.type === "scroll") {
      if (pathname !== "/") {
        router.push("/");
      }
      setMode("idle");
      setTimeout(() => {
        scrollToSection(action.targetId, action.sectionNumber);
      }, 60);
    }
  };

  // Eye Poke escalation handler
  const triggerPoke = useCallback(() => {
    if (
      isDraggingRef.current ||
      performance.now() < postDragCooldownUntilRef.current
    ) {
      return;
    }
    lastActivityRef.current = Date.now();
    isPokedRef.current = true;
    setIsSleeping(false);
    setWakeToastLine(null);
    if (hoverOpenTimerRef.current) {
      clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }

    const idx = pokeCountRef.current;
    pokeCountRef.current = (idx + 1) % POKE_LINES.length;
    const line = POKE_LINES[idx];

    emitMotionEvent("hit-poke", { count: idx + 1 });
    setPokedLine(line);

    if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = setTimeout(() => {
      setPokedLine(null);
    }, 1500);

    if (pokeResetTimerRef.current) clearTimeout(pokeResetTimerRef.current);
    pokeResetTimerRef.current = setTimeout(() => {
      pokeCountRef.current = 0;
    }, 20_000);
  }, []);

  const handlePokeEyes = (event: ReactMouseEvent) => {
    event.stopPropagation();
    triggerPoke();
  };

  // Drag & Shake handlers (idle mode only)
  const handleDragStart = () => {
    hasMovedPastDragRef.current = false;
    shookRef.current = false;
    lastVelSignRef.current = { x: 0, y: 0 };
    reversalTimesRef.current = [];
  };

  const handleDrag = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const dist = Math.hypot(info.offset.x, info.offset.y);
    if (dist > 6) {
      if (!hasMovedPastDragRef.current) {
        hasMovedPastDragRef.current = true;
        setIsDragging(true);
        setIsSleeping(false);
        setWakeToastLine(null);
      }
      setDragLag({
        x: clamp(-info.velocity.x / 180, -3, 3),
        y: clamp(-info.velocity.y / 180, -3, 3),
      });
    }

    // Track rapid direction reversals in X or Y velocity (|v| > 320)
    const now = performance.now();
    const vx = info.velocity.x;
    const vy = info.velocity.y;
    const signX = Math.abs(vx) > 320 ? Math.sign(vx) : 0;
    const signY = Math.abs(vy) > 320 ? Math.sign(vy) : 0;

    let reversed = false;
    if (
      signX !== 0 &&
      lastVelSignRef.current.x !== 0 &&
      signX !== lastVelSignRef.current.x
    ) {
      reversed = true;
    }
    if (
      signY !== 0 &&
      lastVelSignRef.current.y !== 0 &&
      signY !== lastVelSignRef.current.y
    ) {
      reversed = true;
    }

    if (signX !== 0) lastVelSignRef.current.x = signX;
    if (signY !== 0) lastVelSignRef.current.y = signY;

    if (reversed) {
      reversalTimesRef.current.push(now);
      reversalTimesRef.current = reversalTimesRef.current.filter(
        (t) => now - t <= 550
      );
      if (reversalTimesRef.current.length >= 3) {
        shookRef.current = true;
        emitMotionEvent("hit-rattle", { vx, vy });
      }
    }
  };

  const handleDragEnd = () => {
    const wasDragged = hasMovedPastDragRef.current;
    const wasShaken = shookRef.current;

    setIsDragging(false);
    setDragLag({ x: 0, y: 0 });
    hasMovedPastDragRef.current = false;
    shookRef.current = false;
    reversalTimesRef.current = [];

    if (!wasDragged) return;

    postDragCooldownUntilRef.current = performance.now() + 180;
    lastActivityRef.current = Date.now();
    emitMotionEvent("hit-boing");

    if (wasShaken) {
      const line = DIZZY_LINES[dizzyIndexRef.current % DIZZY_LINES.length];
      dizzyIndexRef.current += 1;
      setDizzyLine(line);
      if (dizzyTimerRef.current) clearTimeout(dizzyTimerRef.current);
      dizzyTimerRef.current = setTimeout(() => {
        setDizzyLine(null);
      }, 2600);
    }
  };

  const handleMouseEnter = () => {
    if (
      isDraggingRef.current ||
      performance.now() < postDragCooldownUntilRef.current
    ) {
      return;
    }
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (hoverOpenTimerRef.current) {
      clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (modeRef.current === "idle") {
      hoverOpenTimerRef.current = setTimeout(() => {
        hoverOpenTimerRef.current = null;
        if (
          modeRef.current === "idle" &&
          !isDraggingRef.current &&
          !isHoveringEyesRef.current &&
          !isPokedRef.current &&
          performance.now() >= postDragCooldownUntilRef.current
        ) {
          emitMotionEvent("hover-tick", { label: "hit-pill" });
          enterMode("hover");
        }
      }, 280);
    }
  };

  const handleMouseLeave = () => {
    if (hoverOpenTimerRef.current) {
      clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    isHoveringEyesRef.current = false;
    if (mode !== "hover") return;
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      setMode((cur) => (cur === "hover" ? "idle" : cur));
    }, 140);
  };

  const handleIdlePillClick = () => {
    if (
      isDraggingRef.current ||
      performance.now() < postDragCooldownUntilRef.current
    ) {
      return;
    }
    emitMotionEvent("hover-tick", { label: "hit-pill-tap" });
    enterMode("hover");
  };

  const resolvedSectionId: SectionRouteId = pathname.startsWith("/projects")
    ? "projects-page"
    : activeSectionId === "projects-page"
      ? "section-hero"
      : activeSectionId;
  const activeMeta = SECTION_META[resolvedSectionId];
  const currentTourStep = TOUR_STEPS[tourIndex];
  const strokeOffset = RING_CIRCUMFERENCE * (1 - scrollProgress);

  // Clean override priority chain in idle mode:
  // dragging > heart > dizzy > poked > gforce > wakeToast > sleeping > default
  const idleMood: HitMood = isDragging
    ? "startled"
    : isHeartActive
      ? "heart"
      : dizzyLine
        ? "dizzy"
        : pokedLine
          ? "poked"
          : gforceState
            ? gforceState.dir === "down"
              ? "gforce-down"
              : "gforce-up"
            : isSleeping
              ? "sleeping"
              : "idle";

  const eyeMood: HitMood =
    mode === "idle"
      ? idleMood
      : justCopied || tourFinishHappy
        ? "happy"
        : isHeartActive
          ? "heart"
          : mode === "ask" && isThinking
            ? "thinking"
            : mode === "hover" || mode === "tour"
              ? "curious"
              : mode === "wrap"
                ? "happy"
                : "idle";

  const idlePillDisplay = isDragging
    ? { key: "dragging", text: activeMeta.label, tone: "normal" as const }
    : isHeartActive
      ? { key: "heart", text: "Inbox ready ♥", tone: "heart" as const }
      : dizzyLine
        ? { key: `dizzy-${dizzyLine}`, text: dizzyLine, tone: "amber" as const }
        : pokedLine
          ? { key: `poke-${pokedLine}`, text: pokedLine, tone: "amber" as const }
          : gforceState
            ? {
              key: "gforce",
              text: `${gforceState.speed} px/s`,
              tone: "amber" as const,
            }
            : wakeToastLine
              ? {
                key: `wake-${wakeToastLine}`,
                text: wakeToastLine,
                tone: "normal" as const,
              }
              : isSleeping
                ? { key: "sleeping", text: "zzz...", tone: "muted" as const }
                : {
                  key: `sec-${activeMeta.id}`,
                  text: activeMeta.label,
                  tone: "normal" as const,
                };

  const mins = Math.floor(sessionSeconds / 60);
  const secs = sessionSeconds % 60;
  const wrapStatLines = [
    "You reached the bottom. Most portfolios never get this far.",
    `You spent ${mins}m ${secs}s here. I counted. It's literally my job.`,
    `You scrolled roughly ${scrolledMeters.toFixed(1)} metres of blueprint to get here.`,
    `I blinked ${blinkCount} times while you read. You never noticed.`,
    "3 shipped apps, 150+ DSA problems, and one slightly observant pill.",
  ];

  const widthClass =
    mode === "idle"
      ? "w-auto min-w-[184px] max-w-[300px] rounded-full"
      : mode === "hover"
        ? "w-[min(340px,calc(100vw-24px))] rounded-2xl"
        : mode === "tour" || mode === "wrap"
          ? "w-[min(420px,calc(100vw-24px))] rounded-2xl"
          : isAskExpanded
            ? "w-[min(560px,calc(100vw-24px))] rounded-2xl"
            : "w-[min(400px,calc(100vw-24px))] rounded-2xl";

  const pillTextClass =
    idlePillDisplay.tone === "heart"
      ? "text-rose-300"
      : idlePillDisplay.tone === "amber"
        ? "text-amber-300"
        : idlePillDisplay.tone === "muted"
          ? "text-[#63636E]"
          : "text-[#F4F4F5]";

  const dragBounds = isMobile
    ? { top: -6, bottom: 110, left: -75, right: 75 }
    : { top: -6, bottom: 130, left: -170, right: 170 };

  return (
    <div
      ref={containerRef}
      data-hit-assistant="true"
      data-hit-mode={mode}
      data-hit-mood={eyeMood}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={() => {
        if (hoverOpenTimerRef.current) {
          clearTimeout(hoverOpenTimerRef.current);
          hoverOpenTimerRef.current = null;
        }
      }}
      className={`fixed top-3.5 left-1/2 -translate-x-1/2 z-50 ${
        hasEnteredSite ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Radial heart-spark dots on email copy (above pill z-30 so all 8 rays remain visible) */}
      <AnimatePresence>
        {sparkBurstKey > 0 && isHeartActive ? (
          <div
            key={sparkBurstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            {SPARK_DOTS.map((dot) => {
              const rad = (dot.angle * Math.PI) / 180;
              const tx = Math.round(Math.cos(rad) * 104);
              const ty = Math.round(Math.sin(rad) * 32);
              return (
                <motion.span
                  key={dot.angle}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x: tx, y: ty, scale: 1, opacity: 0 }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                  style={{
                    width: dot.size,
                    height: dot.size,
                    backgroundColor: dot.color,
                  }}
                  className="absolute rounded-full"
                />
              );
            })}
          </div>
        ) : null}
      </AnimatePresence>

      <motion.div
        layout
        drag={mode === "idle"}
        dragSnapToOrigin
        dragElastic={0.45}
        dragConstraints={dragBounds}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 22 }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className={`relative z-20 ${widthClass} bg-[#0C0C10]/92 backdrop-blur-xl border border-white/[0.12] shadow-[0_12px_40px_rgba(0,0,0,0.65)] text-[#F4F4F5] overflow-hidden ${mode === "idle" ? "cursor-grab active:cursor-grabbing" : ""
          }`}
      >
        {/* MODE: IDLE COMPACT PILL */}
        {mode === "idle" ? (
          <div
            role="button"
            tabIndex={0}
            onClick={handleIdlePillClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleIdlePillClick();
              }
            }}
            aria-label={`Hit guide — active section ${activeMeta.label}. Open quick menu`}
            className="w-full h-10 px-3.5 flex items-center justify-between gap-3 select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/60 rounded-full"
          >
            <span
              role="button"
              tabIndex={0}
              aria-label="Poke Hit's eyes"
              onMouseEnter={() => {
                isHoveringEyesRef.current = true;
                if (hoverOpenTimerRef.current) {
                  clearTimeout(hoverOpenTimerRef.current);
                  hoverOpenTimerRef.current = null;
                }
              }}
              onMouseLeave={() => {
                isHoveringEyesRef.current = false;
              }}
              onClick={handlePokeEyes}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  triggerPoke();
                }
              }}
              className="inline-flex items-center justify-center rounded-full p-0.5 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/60"
            >
              <HitEyes
                mood={eyeMood}
                dragLag={dragLag}
                onBlink={() => setBlinkCount((c) => c + 1)}
              />
            </span>

            <AnimatePresence mode="wait">
              <motion.span
                key={idlePillDisplay.key}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.09 }}
                data-hit-section-label="true"
                className={`font-mono text-[11px] tracking-[0.08em] whitespace-nowrap truncate ${idlePillDisplay.key.startsWith("sec-") ||
                  idlePillDisplay.key === "dragging"
                  ? "uppercase tracking-[0.12em]"
                  : ""
                  } ${pillTextClass}`}
              >
                {idlePillDisplay.text}
              </motion.span>
            </AnimatePresence>

            {/* 18px circular SVG scroll-progress ring */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="shrink-0 -rotate-90"
            >
              <circle
                cx="10"
                cy="10"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="2"
              />
              <circle
                cx="10"
                cy="10"
                r={RING_RADIUS}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
              />
            </svg>
          </div>
        ) : null}

        {/* MODE: HOVER QUICK-CARD */}
        {mode === "hover" ? (
          <div className="p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <HitEyes
                  mood={eyeMood}
                  onBlink={() => setBlinkCount((c) => c + 1)}
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] truncate">
                  HIT · {activeMeta.label}
                </span>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-white/10 bg-[#141419] text-amber-300 shrink-0">
                {Math.round(scrollProgress * 100)}%
              </span>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              {activeMeta.quip}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleStartTour}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
              >
                <Compass className="w-3 h-3" aria-hidden="true" />
                <span>Take the tour</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenAsk()}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-blue-400/35 bg-blue-400/10 text-blue-300 hover:bg-blue-400/15 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3 h-3" aria-hidden="true" />
                <span>Ask Hit</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-white/[0.18] transition-colors cursor-pointer"
              >
                {justCopied ? (
                  <>
                    <Check
                      className="w-3 h-3 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="text-emerald-300">Copied!</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-3 h-3" aria-hidden="true" />
                    <span>Email</span>
                  </>
                )}
              </button>

              {currentScrollY > 180 ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = pathname.startsWith("/projects")
                      ? "/"
                      : "/projects";
                    emitMotionEvent("nav-switch", {
                      label: `hit-jump-${target}`,
                    });
                    setMode("idle");
                    router.push(target);
                  }}
                  className="ml-auto font-mono text-[10px] uppercase tracking-wider px-2 py-1.5 rounded-lg border border-white/10 text-[#A1A1AA] hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
                >
                  {pathname.startsWith("/projects") ? "← Home" : "Projects →"}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* MODE: GUIDED TOUR */}
        {mode === "tour" ? (
          <div className="p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <HitEyes
                  mood={eyeMood}
                  onBlink={() => setBlinkCount((c) => c + 1)}
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-300">
                  TOUR · 0{tourIndex + 1} / 0{TOUR_STEPS.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  emitMotionEvent("nav-switch", { label: "hit-tour-close" });
                  setMode("idle");
                }}
                aria-label="Close guided tour"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-6 gap-1" aria-hidden="true">
              {TOUR_STEPS.map((step, idx) => (
                <span
                  key={step.step}
                  className={`h-1 rounded-full transition-colors duration-200 ${idx <= tourIndex ? "bg-amber-400" : "bg-white/10"
                    }`}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={currentTourStep.step}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="text-xs sm:text-[13px] text-zinc-200 leading-relaxed"
              >
                {currentTourStep.narration}
              </motion.p>
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={tourIndex === 0}
                  onClick={() => handleStepChange(tourIndex - 1)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStepChange(tourIndex + 1)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] px-3 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
                >
                  {tourIndex === TOUR_STEPS.length - 1 ? (
                    <>
                      <span>Finish</span>
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Next</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleOpenAsk(currentTourStep.askPrompt)}
                className="font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-blue-400/30 bg-blue-400/10 text-blue-300 hover:bg-blue-400/15 transition-colors cursor-pointer"
              >
                Ask about this
              </button>
            </div>
          </div>
        ) : null}

        {/* MODE: SCRIPTED Q&A DRAWER */}
        {mode === "ask" ? (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5 min-w-0">
                <HitEyes
                  mood={eyeMood}
                  onBlink={() => setBlinkCount((c) => c + 1)}
                />
                <div className="min-w-0">
                  <div className="font-mono text-xs font-medium text-[#F4F4F5] leading-tight">
                    Hit
                  </div>
                  <div className="font-mono text-[10px] text-[#63636E] truncate">
                    answers only from this portfolio
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    emitMotionEvent("nav-switch", { label: "hit-ask-resize" });
                    setIsAskExpanded((v) => !v);
                  }}
                  aria-label={
                    isAskExpanded ? "Compact drawer" : "Expand drawer"
                  }
                  title={isAskExpanded ? "Compact" : "Expand"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
                >
                  {isAskExpanded ? (
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    emitMotionEvent("nav-switch", { label: "hit-ask-close" });
                    setMode("idle");
                  }}
                  aria-label="Close Ask Hit"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              className={`px-3.5 py-3 space-y-3 overflow-y-auto ${isAskExpanded ? "max-h-[400px]" : "max-h-[260px]"
                }`}
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"
                    }`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed ${msg.role === "user"
                      ? "bg-amber-500/15 border border-amber-500/40 text-amber-100"
                      : "bg-[#141419] border border-white/[0.08] text-zinc-200"
                      }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {msg.actions.map((action) =>
                        action.type === "external" ? (
                          <a
                            key={action.label}
                            href={action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              emitMotionEvent("nav-switch", {
                                label: action.label,
                              })
                            }
                            className="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-md border border-blue-400/35 bg-blue-400/10 text-blue-300 hover:bg-blue-400/15 transition-colors"
                          >
                            <span>{action.label}</span>
                            <ExternalLink
                              className="w-2.5 h-2.5"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <button
                            key={action.label}
                            type="button"
                            onClick={() => handleActionChip(action)}
                            className="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
                          >
                            {action.type === "copy-email" ? (
                              justCopied ? (
                                <>
                                  <Check
                                    className="w-2.5 h-2.5"
                                    aria-hidden="true"
                                  />
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="w-2.5 h-2.5"
                                    aria-hidden="true"
                                  />
                                  <span>{action.label}</span>
                                </>
                              )
                            ) : (
                              <span>{action.label}</span>
                            )}
                          </button>
                        )
                      )}
                    </div>
                  ) : null}
                </div>
              ))}

              {isThinking ? (
                <div className="flex items-start">
                  <div className="rounded-xl px-3 py-2 bg-[#141419] border border-white/[0.08] inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              ) : null}

              <div ref={chatEndRef} />
            </div>

            <div className="px-3.5 py-2 border-t border-white/[0.06] flex items-center gap-1.5 overflow-x-auto">
              {HIT_QA_ENTRIES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() =>
                    emitMotionEvent("hover-tick", { label: entry.id })
                  }
                  onClick={() => submitQuestion(entry.question)}
                  className="shrink-0 font-mono text-[10px] px-2.5 py-1 rounded-full border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-amber-300 hover:border-amber-500/45 transition-colors cursor-pointer"
                >
                  {entry.question}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleAskSubmit}
              className="px-3.5 py-2.5 border-t border-white/[0.08] flex items-center gap-2 bg-[#09090D]"
            >
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ask Hit about Mohit..."
                aria-label="Ask Hit about Mohit"
                className="flex-1 min-w-0 bg-[#141419] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-[#F4F4F5] placeholder:text-[#63636E] focus:outline-none focus:border-amber-500/50"
              />
              <button
                type="submit"
                disabled={!queryInput.trim()}
                aria-label="Send question"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        ) : null}

        {/* MODE: END-OF-PAGE "THAT'S A WRAP" CONTACT NUDGE */}
        {mode === "wrap" ? (
          <div className="p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <HitEyes
                  mood="happy"
                  onBlink={() => setBlinkCount((c) => c + 1)}
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-300">
                  THAT&apos;S A WRAP
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  emitMotionEvent("nav-switch", { label: "hit-wrap-dismiss" });
                  setMode("idle");
                }}
                aria-label="Dismiss wrap card"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {wrapTab === "summary" ? (
              <>
                <div className="rounded-xl border border-white/[0.08] bg-[#141419] px-3 py-2.5 min-h-[48px] flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={statLineIndex}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs text-zinc-200 leading-relaxed"
                    >
                      {wrapStatLines[statLineIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      emitMotionEvent("nav-switch", {
                        label: "hit-wrap-contact",
                      });
                      setWrapTab("contact");
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] px-3 py-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
                  >
                    <Mail className="w-3 h-3" aria-hidden="true" />
                    <span>Contact Mohit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenAsk()}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-blue-400/35 bg-blue-400/10 text-blue-300 hover:bg-blue-400/15 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3 h-3" aria-hidden="true" />
                    <span>Ask me instead</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      emitMotionEvent("nav-switch", {
                        label: "hit-wrap-surprise",
                      });
                      setWrapTab("surprise");
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#141419] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>Surprise me</span>
                  </button>
                </div>
              </>
            ) : null}

            {wrapTab === "contact" ? (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-white/[0.08] bg-[#141419] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-zinc-200 truncate">
                      {PORTFOLIO.profile.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyEmail()}
                      className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-1 rounded border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 shrink-0 cursor-pointer"
                    >
                      {justCopied ? (
                        <>
                          <Check className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
                    <Phone className="w-3 h-3 text-[#63636E]" aria-hidden="true" />
                    <a
                      href={`tel:${PORTFOLIO.profile.phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#F4F4F5] transition-colors"
                    >
                      {PORTFOLIO.profile.phone}
                    </a>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <a
                      href={PORTFOLIO.profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-1 rounded border border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-[#F4F4F5]"
                    >
                      <GitHubIcon className="w-3 h-3" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={PORTFOLIO.profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-1 rounded border border-white/10 bg-[#101014] text-[#A1A1AA] hover:text-[#F4F4F5]"
                    >
                      <LinkedInIcon className="w-3 h-3" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={PORTFOLIO.profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-1 rounded border border-blue-400/35 bg-blue-400/10 text-blue-300 hover:bg-blue-400/15"
                    >
                      <span>Resume PDF</span>
                      <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setWrapTab("summary")}
                  className="font-mono text-[11px] text-[#A1A1AA] hover:text-amber-300 transition-colors cursor-pointer"
                >
                  ← Back
                </button>
              </div>
            ) : null}

            {wrapTab === "surprise" ? (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-amber-500/30 bg-[#141419] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300 mb-1">
                    FACT 0{factIndex + 1} / 0{SURPRISE_FACTS.length}
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    {SURPRISE_FACTS[factIndex]}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setWrapTab("summary")}
                    className="font-mono text-[11px] text-[#A1A1AA] hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    ← Back
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      emitMotionEvent("nav-switch", {
                        label: "hit-next-fact",
                      });
                      setFactIndex((idx) => (idx + 1) % SURPRISE_FACTS.length);
                    }}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
                  >
                    Next fact →
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </motion.div>
    </div>
  );
}
