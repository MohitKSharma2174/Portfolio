"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUpRight, Check, Copy, FileText, Mail } from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import { emitMotionEvent } from "@/lib/motionEvents";
import { SectionHeader } from "@/components/layout/SectionHeader";
import { WireframeBoxReveal } from "@/components/motion/WireframeBoxReveal";

interface ContactSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  active: boolean;
  skipImmediately: boolean;
  isMobile: boolean;
}

const CARD_CLASS =
  "group w-full text-left bg-[#101014] border border-white/[0.08] hover:border-amber-500/40 rounded-xl p-4 transition-all flex flex-col justify-between gap-2";

export function ContactSection({
  sectionRef,
  active,
  skipImmediately,
  isMobile,
}: ContactSectionProps) {
  const { profile } = PORTFOLIO;
  const [emailCopied, setEmailCopied] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);

  const timersRef = useRef<{
    email: ReturnType<typeof setTimeout> | null;
    phone: ReturnType<typeof setTimeout> | null;
  }>({ email: null, phone: null });

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      if (timers.email) clearTimeout(timers.email);
      if (timers.phone) clearTimeout(timers.phone);
    };
  }, []);

  const handleCopyCard = async (
    kind: "email" | "phone",
    value: string,
    fallbackHref: string,
    eventLabel: string
  ) => {
    emitMotionEvent("nav-switch", { label: eventLabel });
    const setCopied = kind === "email" ? setEmailCopied : setPhoneCopied;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        if (kind === "email") {
          emitMotionEvent("email-copied", { label: "contact-card" });
        }
        setCopied(true);
        const existing = timersRef.current[kind];
        if (existing) clearTimeout(existing);
        timersRef.current[kind] = setTimeout(() => setCopied(false), 2000);
        return;
      }
      window.location.assign(fallbackHref);
    } catch {
      window.location.assign(fallbackHref);
    }
  };

  const copyCards = [
    {
      key: "email" as const,
      label: "EMAIL",
      value: profile.email,
      copied: emailCopied,
      hoverLabel: "contact-email-card",
      eventLabel: "contact-copy-email",
      fallbackHref: `mailto:${profile.email}`,
      monoValue: false,
    },
    {
      key: "phone" as const,
      label: "PHONE",
      value: profile.phone,
      copied: phoneCopied,
      hoverLabel: "contact-phone-card",
      eventLabel: "contact-copy-phone",
      fallbackHref: `tel:${profile.phone.replace(/\s+/g, "")}`,
      monoValue: true,
    },
  ];

  const externalCards = [
    {
      key: "github",
      label: "GITHUB",
      value: profile.githubHandle,
      href: profile.github,
      hoverLabel: "contact-github-card",
      clickLabel: "contact-github",
    },
    {
      key: "linkedin",
      label: "LINKEDIN",
      value: "in/mohitksharma2174",
      href: profile.linkedin,
      hoverLabel: "contact-linkedin-card",
      clickLabel: "contact-linkedin",
    },
  ];

  return (
    <section
      id="section-contact"
      ref={sectionRef}
      data-intro-target="contact"
      className="px-4 sm:px-6 py-8 sm:py-9"
    >
      <SectionHeader
        index="06"
        title="CONNECT & CONTACT"
        cursorPersona="Mira"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
      />

      <WireframeBoxReveal
        persona="Kai"
        label="contact-grid"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={120}
        durationMs={620}
      >
        <div>
          <p className="text-sm text-[#A1A1AA] mb-4 leading-relaxed">
            Open to software engineering roles, internships, and meaningful
            builds. Based in Jaipur, Rajasthan.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {copyCards.map((card) => (
              <button
                key={card.key}
                type="button"
                onMouseEnter={() =>
                  emitMotionEvent("hover-tick", { label: card.hoverLabel })
                }
                onClick={() =>
                  void handleCopyCard(
                    card.key,
                    card.value,
                    card.fallbackHref,
                    card.eventLabel
                  )
                }
                title={`Copy ${card.value}`}
                className={`${CARD_CLASS} cursor-pointer`}
              >
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#63636E]">
                    {card.label}
                  </span>
                  <span className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider">
                    {card.copied ? (
                      <>
                        <Check
                          className="w-3 h-3 text-amber-400"
                          aria-hidden="true"
                        />
                        <span className="text-amber-300">COPIED!</span>
                      </>
                    ) : (
                      <Copy
                        className="w-3.5 h-3.5 text-[#63636E] group-hover:text-amber-300 transition-colors"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </div>
                <span
                  className={`block w-full text-sm text-[#F4F4F5] truncate group-hover:text-amber-200 transition-colors ${
                    card.monoValue ? "font-mono" : ""
                  }`}
                >
                  {card.value}
                </span>
              </button>
            ))}

            {externalCards.map((card) => (
              <a
                key={card.key}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() =>
                  emitMotionEvent("hover-tick", { label: card.hoverLabel })
                }
                onClick={() =>
                  emitMotionEvent("nav-switch", { label: card.clickLabel })
                }
                className={CARD_CLASS}
              >
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#63636E]">
                    {card.label}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 shrink-0 text-[#63636E] group-hover:text-amber-300 transition-colors"
                    aria-hidden="true"
                  />
                </div>
                <span className="block w-full text-sm font-mono text-[#F4F4F5] truncate group-hover:text-amber-200 transition-colors">
                  {card.value}
                </span>
              </a>
            ))}
          </div>
        </div>
      </WireframeBoxReveal>

      <WireframeBoxReveal
        persona="Rory"
        label="contact-ctas"
        active={active}
        skipImmediately={skipImmediately}
        isMobile={isMobile}
        delayMs={320}
        durationMs={480}
        className="mt-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            onMouseEnter={() =>
              emitMotionEvent("hover-tick", { label: "contact-direct-email" })
            }
            onClick={() =>
              emitMotionEvent("nav-switch", { label: "contact-direct-email" })
            }
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] px-4 py-2.5 rounded-lg border border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 hover:border-amber-400/70 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>SEND EMAIL DIRECTLY</span>
          </a>

          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() =>
              emitMotionEvent("hover-tick", { label: "contact-resume-pdf" })
            }
            onClick={() =>
              emitMotionEvent("nav-switch", { label: "contact-resume-pdf" })
            }
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] px-4 py-2.5 rounded-lg border border-blue-400/30 bg-blue-400/[0.08] text-blue-300 hover:bg-blue-400/15 hover:border-blue-400/50 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>VIEW RESUME PDF</span>
          </a>
        </div>
      </WireframeBoxReveal>
    </section>
  );
}
