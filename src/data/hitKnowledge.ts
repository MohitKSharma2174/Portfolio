import { PORTFOLIO } from "@/data/portfolio";

export type HomeSectionId =
  | "section-hero"
  | "section-intro"
  | "section-github"
  | "section-skills"
  | "section-work"
  | "section-education"
  | "section-contact"
  | "section-footer";

export type SectionRouteId = HomeSectionId | "projects-page";

export interface SectionMetadata {
  id: SectionRouteId;
  label: string;
  quip: string;
}

export const SECTION_META: Record<SectionRouteId, SectionMetadata> = {
  "section-hero": {
    id: "section-hero",
    label: "Top",
    quip: "Hit 'Take Tour' below for the guided walk, or just scroll at your own pace.",
  },
  "section-intro": {
    id: "section-intro",
    label: "Intro",
    quip: "Hover the highlighted words in his intro for little details.",
  },
  "section-github": {
    id: "section-github",
    label: "GitHub",
    quip: "Live repo stats, 150+ DSA solved, and crisp hover ticks on the grid.",
  },
  "section-skills": {
    id: "section-skills",
    label: "Skills",
    quip: "Hover any skill pill to see exactly where he shipped it.",
  },
  "section-work": {
    id: "section-work",
    label: "Work",
    quip: "Three shipped apps: AARC, WorkFlow HRMS, and Anvaya.",
  },
  "section-education": {
    id: "section-education",
    label: "Education",
    quip: "B.Tech CSE at JECRC University, Jaipur, plus 3 NPTEL certs.",
  },
  "section-contact": {
    id: "section-contact",
    label: "Contact",
    quip: "Click his email card below if you want to make my eyes turn to hearts.",
  },
  "section-footer": {
    id: "section-footer",
    label: "End",
    quip: "He replies fast. I'm faster, though.",
  },
  "projects-page": {
    id: "projects-page",
    label: "Projects",
    quip: "Click Case Details on any build to inspect the architecture.",
  },
};

export interface TourStep {
  step: number;
  sectionId: HomeSectionId;
  sectionNumber: number; // 0 = hero, 1..6 = sections 01..06
  label: string;
  narration: string;
  askPrompt: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    step: 1,
    sectionId: "section-hero",
    sectionNumber: 0,
    label: "Top",
    narration:
      "Start here. Mohit builds full-stack web apps and real-world AI tools out of Jaipur.",
    askPrompt: "Who is Mohit?",
  },
  {
    step: 2,
    sectionId: "section-intro",
    sectionNumber: 1,
    label: "Intro",
    narration:
      "A closer look at his B.Tech CSE background, C++/DSA fundamentals, and creative pursuits beyond code.",
    askPrompt: "Who is Mohit?",
  },
  {
    step: 3,
    sectionId: "section-github",
    sectionNumber: 2,
    label: "GitHub",
    narration:
      "Live public repos, 150+ DSA problems solved across LeetCode/CodeChef/TUF, and 8 core languages.",
    askPrompt: "What's his tech stack & DSA?",
  },
  {
    step: 4,
    sectionId: "section-skills",
    sectionNumber: 3,
    label: "Skills",
    narration:
      "C++, Python, Next.js, FastAPI, .NET 10, GraphQL, and PostgreSQL—hover any pill to inspect where it shipped.",
    askPrompt: "What's his tech stack & DSA?",
  },
  {
    step: 5,
    sectionId: "section-work",
    sectionNumber: 4,
    label: "Work",
    narration:
      "Three live builds: AARC for AI reading, WorkFlow HRMS with .NET 10 & GraphQL, and Anvaya for 30-language translation.",
    askPrompt: "Tell me about AARC",
  },
  {
    step: 6,
    sectionId: "section-education",
    sectionNumber: 5,
    label: "Education",
    narration:
      "Pursuing B.Tech CSE at JECRC University, Jaipur, Rajasthan (7.0 CGPA, Expected 2027) alongside 3 NPTEL certifications.",
    askPrompt: "Education & NPTEL certs?",
  },
  {
    step: 7,
    sectionId: "section-contact",
    sectionNumber: 6,
    label: "Contact",
    narration:
      "Ready to connect? Copy his email or phone directly, inspect GitHub/LinkedIn, or grab his Resume PDF.",
    askPrompt: "How can I contact him?",
  },
];

export type HitActionChip =
  | { type: "link"; label: string; href: string }
  | { type: "external"; label: string; href: string }
  | { type: "scroll"; label: string; targetId: HomeSectionId; sectionNumber: number }
  | { type: "copy-email"; label: string };

export interface HitQAEntry {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  actions?: HitActionChip[];
}

export const HIT_QA_ENTRIES: HitQAEntry[] = [
  {
    id: "who",
    question: "Who is Mohit?",
    keywords: ["who", "mohit", "about", "bio", "background", "intro", "student", "sde", "jaipur"],
    answer: `Mohit Kumar Sharma is a final-year B.Tech Computer Science student at JECRC University, Jaipur, Rajasthan (Expected 2027), with a strong foundation in C++ and Data Structures & Algorithms. He focuses on backend architectures and full-stack apps using Next.js, FastAPI, .NET 10, GraphQL, PostgreSQL, and practical LLM pipelines.`,
    actions: [
      {
        type: "external",
        label: "Open Resume →",
        href: PORTFOLIO.profile.resumeUrl,
      },
    ],
  },
  {
    id: "aarc",
    question: "Tell me about AARC",
    keywords: ["aarc", "reading", "companion", "youtube", "transcript", "eli5", "vocab", "vault", "audio", "groq", "fastapi", "sqlalchemy", "alembic", "pwa"],
    answer: `AARC (Anything Anywhere Reading Companion, Nov 2026) uses a dual-engine parser for web articles and YouTube transcripts, JWT auth with user-scoped PostgreSQL isolation via SQLAlchemy and Alembic, a resilient Groq LLM pipeline for summaries and ELI5 tooltips, plus a network-first PWA Service Worker, Ctrl+K search, and audio playback.`,
    actions: [
      {
        type: "link",
        label: "Inspect AARC →",
        href: "/projects?open=aarc",
      },
      {
        type: "external",
        label: "Live App →",
        href: "https://ai-reading-assistant-rust.vercel.app/",
      },
    ],
  },
  {
    id: "workflow",
    question: "What did he build in WorkFlow?",
    keywords: ["workflow", "hrms", "hr", "role", "attendance", "payroll", "okr", "dotnet", ".net", "graphql", "zustand", "tanstack", "cqrs"],
    answer: `WorkFlow (Global HRMS, Jun 2026) is a 16-module mobile-first HRMS unifying onboarding, shift attendance, India statutory payroll, and OKRs—with 4-role Zustand persona switching, TanStack data grids, jsPDF exports, and a modular .NET 10 backend using HotChocolate GraphQL, MediatR CQRS, FluentValidation, and PostgreSQL.`,
    actions: [
      {
        type: "link",
        label: "Inspect WorkFlow →",
        href: "/projects?open=workflow",
      },
      {
        type: "external",
        label: "Live App →",
        href: "https://workflow-hrms-net.vercel.app/",
      },
    ],
  },
  {
    id: "anvaya",
    question: "How does Anvaya work?",
    keywords: ["anvaya", "translate", "translation", "grammar", "language", "openrouter", "openai", "founder", "xss"],
    answer: `Anvaya (Feb 2026), where Mohit served as Founder & Lead Developer, is a zero-bundler AI writing workspace with 9 style presets and 30-language translation backed by a Vercel Serverless OpenAI SDK proxy (POST /api/chat) for OpenRouter, hardened with textContent XSS protection, in-flight guards, and Ctrl+Enter hotkeys.`,
    actions: [
      {
        type: "link",
        label: "Inspect Anvaya →",
        href: "/projects?open=anvaya",
      },
      {
        type: "external",
        label: "Live App →",
        href: "https://anvaya-ai.vercel.app/",
      },
    ],
  },
  {
    id: "stack",
    question: "What's his tech stack & DSA?",
    keywords: [
      "stack",
      "skill",
      "skills",
      "tech",
      "dsa",
      "leetcode",
      "codechef",
      "takeuforward",
      "c++",
      "c#",
      "sql",
      "python",
      "java",
      "typescript",
      "javascript",
      "next",
      "react",
      "postgres",
      "postgresql",
      "tailwind",
      "zustand",
      "tanstack",
      ".net",
      "graphql",
      "docker",
      "vercel",
      "render",
      "oop",
      "dbms",
      "os",
      "git",
    ],
    answer: `Languages: C++, C, Python, Java, TypeScript, JavaScript, SQL, C#. Frontend: Next.js, React, Tailwind CSS, HTML5, CSS3, Zustand, TanStack Table. Backend & DB: FastAPI, Node.js, .NET 10, GraphQL, REST APIs, PostgreSQL, SQLAlchemy, Alembic. Tools & Cloud: Git, GitHub, Docker, Vercel, Render, Visual Studio Code, Groq LLM, OpenRouter API. Core CS: 150+ DSA problems solved on LeetCode, CodeChef & TakeUForward, OOP, OS, DBMS, Computer Networks.`,
    actions: [
      {
        type: "scroll",
        label: "Jump to Skills ↓",
        targetId: "section-skills",
        sectionNumber: 3,
      },
    ],
  },
  {
    id: "education",
    question: "Education & NPTEL certs?",
    keywords: ["education", "cgpa", "jecrc", "college", "university", "degree", "nptel", "cert", "certification", "rbse", "school", "12th", "10th"],
    answer: `He is pursuing a B.Tech in Computer Science and Engineering at JECRC University, Jaipur, Rajasthan (Expected 2027, CGPA: 7.0). Earlier: RBSE Class XII (79%, 2022) and Class X (84.83%, 2020). NPTEL Certifications: Forest and their Management (Jan 2026), Environment and Development (Jul 2025), and Leadership and Team Effectiveness (Jan 2025).`,
    actions: [
      {
        type: "scroll",
        label: "Jump to Education ↓",
        targetId: "section-education",
        sectionNumber: 5,
      },
    ],
  },
  {
    id: "hobbies",
    question: "Outside coding?",
    keywords: ["outside", "hobby", "hobbies", "game", "games", "gaming", "sketch", "sketching", "paint", "painting", "free time", "fun"],
    answer: `Outside code, Mohit spends time playing video games, sketching, and painting—balancing systems engineering with visual craft.`,
  },
  {
    id: "contact",
    question: "How can I contact him?",
    keywords: ["contact", "email", "mail", "phone", "call", "reach", "hire", "github", "linkedin", "resume", "cv"],
    answer: `Reach Mohit at ${PORTFOLIO.profile.email} or ${PORTFOLIO.profile.phone} (${PORTFOLIO.profile.location}). You can also browse his GitHub (${PORTFOLIO.profile.githubHandle}) and LinkedIn, or grab his Resume PDF directly.`,
    actions: [
      { type: "copy-email", label: "Copy Email" },
      {
        type: "external",
        label: "Open Resume →",
        href: PORTFOLIO.profile.resumeUrl,
      },
    ],
  },
];

export const HIT_SELF_REPLY =
  "I'm Hit—named from the end of Mohit. I track your scroll, blink quietly, and answer questions straight from this portfolio.";

export const HIT_FALLBACK_REPLY =
  "I only know what's on Mohit's portfolio, and I won't make things up. Try asking about AARC, WorkFlow, Anvaya, his tech stack, or how to reach him.";

export function answerHitQuery(query: string): {
  text: string;
  actions?: HitActionChip[];
} {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { text: HIT_FALLBACK_REPLY };
  }

  // Exact preset question match
  const exactPreset = HIT_QA_ENTRIES.find(
    (entry) => entry.question.toLowerCase() === normalized
  );
  if (exactPreset) {
    return { text: exactPreset.answer, actions: exactPreset.actions };
  }

  // Check if user asks specifically about Hit itself (and not Mohit's projects)
  const asksAboutHit =
    /\bhit\b/.test(normalized) &&
    !/\bmohit\b/.test(normalized) &&
    !HIT_QA_ENTRIES.some((e) =>
      e.keywords.some((kw) => normalized.includes(kw))
    );
  if (asksAboutHit) {
    return { text: HIT_SELF_REPLY };
  }

  // Score keyword matches across grounded portfolio entries
  let bestEntry: HitQAEntry | null = null;
  let bestScore = 0;

  for (const entry of HIT_QA_ENTRIES) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length >= 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore > 0) {
    return { text: bestEntry.answer, actions: bestEntry.actions };
  }

  if (/\bhit\b/.test(normalized)) {
    return { text: HIT_SELF_REPLY };
  }

  return { text: HIT_FALLBACK_REPLY };
}

export const SURPRISE_FACTS: string[] = [
  "Anvaya uses a zero-bundler workspace with 9 style presets, 30-language translation, and a Vercel Serverless OpenAI SDK proxy for OpenRouter.",
  "WorkFlow unifies 16 HRMS modules across 4 role personas on Next.js, Zustand, TanStack Table, .NET 10, HotChocolate GraphQL, and MediatR CQRS.",
  "AARC combines a dual-engine article/YouTube parser, SQLAlchemy + Alembic PostgreSQL isolation, Groq LLM ELI5 tooltips, PWA caching, and audio playback.",
  "Mohit has solved 150+ DSA problems across LeetCode, CodeChef, and TakeUForward alongside 3 NPTEL certifications.",
  "Off-duty, he balances backend and systems work with video games, sketching, and painting.",
];
