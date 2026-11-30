"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PORTFOLIO, type ProjectItem } from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";
import { useIntro } from "@/components/motion/IntroContext";
import { ProjectCard } from "./ProjectCard";
import { ProjectModal } from "./ProjectModal";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CursorPersonaName } from "@/components/motion/FigmaCursor";

interface ProjectsShowcaseProps {
  headerCompleted: boolean;
  skippedAll: boolean;
  onForceSkipAll: () => void;
}

const CARD_PERSONAS: Array<{
  banner: CursorPersonaName;
  title: CursorPersonaName;
}> = [
    { banner: "Kai", title: "Mira" },
    { banner: "June", title: "Nora" },
    { banner: "Tara", title: "Kai" },
  ];

export function ProjectsShowcase({
  headerCompleted,
  skippedAll,
  onForceSkipAll,
}: ProjectsShowcaseProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { hydrated, reducedMotion, isMobile, hasEnteredSite } = useIntro();

  const openSlug = searchParams.get("open");
  const activeProject =
    PORTFOLIO.projects.find((project) => project.slug === openSlug) ?? null;

  const [highestEligible, setHighestEligible] = useState<number>(0);
  const [releasedUpTo, setReleasedUpTo] = useState<number>(0);

  const cardRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const initialModalHandledRef = useRef(false);

  const skipCards = hydrated && (reducedMotion || skippedAll);

  // If user arrives via /projects?open=<slug>, reveal cards cleanly behind modal once entered
  useEffect(() => {
    if (!hydrated || !hasEnteredSite || initialModalHandledRef.current) return;
    if (openSlug) {
      initialModalHandledRef.current = true;
      const raf = requestAnimationFrame(() => onForceSkipAll());
      return () => cancelAnimationFrame(raf);
    }
    initialModalHandledRef.current = true;
  }, [hydrated, hasEnteredSite, openSlug, onForceSkipAll]);

  // Trigger Card 1 immediately after header completes
  useEffect(() => {
    if (!hydrated || !hasEnteredSite || skipCards || !headerCompleted) return;
    const raf = requestAnimationFrame(() => {
      setHighestEligible((prev) => Math.max(prev, 1));
    });
    return () => cancelAnimationFrame(raf);
  }, [hydrated, hasEnteredSite, skipCards, headerCompleted]);

  // Observe Cards 2 & 3 sequentially on scroll + catch any skipped cards cleanly
  useEffect(() => {
    if (!hydrated || !hasEnteredSite || skipCards || !headerCompleted) return;

    const evaluateCardsOnScroll = () => {
      const thresholdY = window.innerHeight * 0.88;
      let nextEligible = 1;
      for (let i = 1; i < cardRefs.current.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const entryPoint = rect.top + Math.min(rect.height * 0.12, 48);
        if (rect.bottom < 0 || entryPoint <= thresholdY) {
          nextEligible = Math.max(nextEligible, i + 1);
        }
      }
      if (nextEligible > 1) {
        setHighestEligible((prev) => Math.max(prev, nextEligible));
      }
    };

    const observers: IntersectionObserver[] = [];
    for (let i = 1; i < cardRefs.current.length; i++) {
      const node = cardRefs.current[i];
      if (!node) continue;
      const cardNum = i + 1;
      const obs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setHighestEligible((prev) => Math.max(prev, cardNum));
              obs.disconnect();
              break;
            }
          }
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
      );
      obs.observe(node);
      observers.push(obs);
    }

    const raf = requestAnimationFrame(evaluateCardsOnScroll);
    window.addEventListener("scroll", evaluateCardsOnScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", evaluateCardsOnScroll);
      for (const obs of observers) obs.disconnect();
    };
  }, [hydrated, hasEnteredSite, skipCards, headerCompleted]);

  // Sequential queue pump: Card 1 immediate after header; Cards 2 & 3 stagger briskly so nothing stays hidden
  useEffect(() => {
    if (!hydrated || !hasEnteredSite || skipCards || !headerCompleted) return;
    if (releasedUpTo >= highestEligible) return;

    const nextCard = releasedUpTo + 1;
    const isScrollingDown =
      typeof window !== "undefined" && window.scrollY > 24;
    const delay =
      releasedUpTo === 0 ? 0 : isScrollingDown ? 200 : 620;

    const timer = setTimeout(() => {
      setReleasedUpTo(nextCard);
    }, delay);

    return () => clearTimeout(timer);
  }, [hydrated, hasEnteredSite, skipCards, headerCompleted, releasedUpTo, highestEligible]);

  const handleOpenCaseStudy = useCallback(
    (project: ProjectItem) => {
      emitMotionEvent("nav-switch", { label: `case-open-${project.slug}` });
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.set("open", project.slug);
      router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const handleCloseModal = useCallback(() => {
    emitMotionEvent("nav-switch", { label: "case-close" });
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("open");
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [pathname, router, searchParams]);

  return (
    <>
      <div className="space-y-5">
        {PORTFOLIO.projects.map((project, index) => {
          const cardNumber = index + 1;
          const personas = CARD_PERSONAS[index] ?? CARD_PERSONAS[0];
          const isCardActive = skipCards || releasedUpTo >= cardNumber;

          return (
            <div
              key={project.slug}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
            >
              <ProjectCard
                project={project}
                onOpenCaseStudy={handleOpenCaseStudy}
                bannerPersona={personas.banner}
                titlePersona={personas.title}
                active={isCardActive}
                skipImmediately={skipCards}
                isMobile={isMobile}
              />
            </div>
          );
        })}
      </div>

      <ProjectModal project={activeProject} onClose={handleCloseModal} />
    </>
  );
}
