export type AccentColor = "amber" | "blue" | "emerald";

export interface ProfileData {
  name: string;
  tagline: string;
  location: string;
  availabilityBadge: string;
  email: string;
  phone: string;
  github: string;
  githubHandle: string;
  linkedin: string;
  resumeUrl: string;
  avatarPath: string;
  bioParagraphs: string[];
  hobbies: string[];
}

export interface StatItem {
  id: "dsa" | "apps" | "cgpa" | "certs";
  value: string;
  label: string;
  accent: AccentColor;
}

export interface SkillGroup {
  key: string;
  label: string;
  title: string;
  items: string[];
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  slug: "aarc" | "workflow" | "anvaya";
  title: string;
  shortTitle: string;
  role: string;
  date: string;
  status: "Live" | "In Progress" | "Archived";
  oneLiner: string;
  shortSummary: string;
  highlights: string[];
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  accentColor: AccentColor;
  problem?: string;
  architecture?: string;
  metrics?: string[];
  screenshots?: ProjectScreenshot[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  detail: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
}

export interface PortfolioData {
  profile: ProfileData;
  stats: StatItem[];
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}

export const PORTFOLIO: PortfolioData = {
  profile: {
    name: "Mohit Kumar Sharma",
    tagline:
      "B.Tech CSE student building backend systems, full-stack web apps, and practical AI tools.",
    location: "Jaipur, Rajasthan",
    availabilityBadge: "Jaipur, India · Open to SDE Roles",
    email: "mohitkumarsharma2174@gmail.com",
    phone: "+91 7413959042",
    github: "https://github.com/MohitKSharma2174",
    githubHandle: "@MohitKSharma2174",
    linkedin: "https://www.linkedin.com/in/mohitksharma2174/",
    resumeUrl: "/resume.pdf",
    avatarPath: "/avatar.jpg",
    bioParagraphs: [
      "Final-year B.Tech Computer Science student at JECRC University, Jaipur, with a strong foundation in C++ and Data Structures & Algorithms.",
      "Focused on software development and backend architectures—turning everyday problems into shipped full-stack apps using Next.js, FastAPI, PostgreSQL, and practical LLM pipelines.",
      "Outside code, usually deep into video games, sketching, or painting.",
    ],
    hobbies: ["Playing Video Games", "Sketching", "Painting"],
  },
  stats: [
    {
      id: "dsa",
      value: "150+",
      label: "DSA problems solved",
      accent: "amber",
    },
    {
      id: "apps",
      value: "3",
      label: "Shipped web apps",
      accent: "blue",
    },
    {
      id: "cgpa",
      value: "7.0",
      label: "B.Tech CGPA",
      accent: "emerald",
    },
    {
      id: "certs",
      value: "3",
      label: "NPTEL certifications",
      accent: "amber",
    },
  ],
  skillGroups: [
    {
      key: "languages",
      label: "LANGUAGES",
      title: "Languages",
      items: ["C++", "C", "Python", "Java", "TypeScript", "JavaScript", "SQL", "C#"],
    },
    {
      key: "frontend",
      label: "FRONTEND",
      title: "Frontend",
      items: [
        "Next.js",
        "React",
        "Tailwind CSS",
        "HTML5",
        "CSS3",
        "Zustand",
        "TanStack Table",
      ],
    },
    {
      key: "backend-db",
      label: "BACKEND & DATABASES",
      title: "Backend & Databases",
      items: [
        "FastAPI",
        "Node.js",
        ".NET 10",
        "GraphQL",
        "REST APIs",
        "PostgreSQL",
        "SQLAlchemy",
        "Alembic",
      ],
    },
    {
      key: "tools-cloud",
      label: "TOOLS & CLOUD",
      title: "Tools & Cloud",
      items: [
        "Git",
        "GitHub",
        "Docker",
        "Vercel",
        "Render",
        "Visual Studio Code",
        "Groq LLM",
        "OpenRouter API",
      ],
    },
    {
      key: "core-cs",
      label: "CORE CS & PROBLEM SOLVING",
      title: "Core CS & Problem Solving",
      items: [
        "DSA (150+ problems solved on LeetCode, CodeChef & TakeUForward)",
        "OOP",
        "OS",
        "DBMS",
        "Computer Networks",
      ],
    },
  ],
  projects: [
    {
      slug: "aarc",
      title: "AARC (Anything Anywhere Reading Companion)",
      shortTitle: "AARC",
      role: "Full-Stack Developer",
      date: "Nov 2026",
      status: "Live",
      oneLiner:
        "AI-powered reading companion for web articles and YouTube transcripts.",
      shortSummary:
        "Distraction-free AI reading companion ingesting web articles and YouTube transcripts with JWT tenant isolation, Groq LLM summaries, ELI5 tooltips, PWA caching, and audio playback.",
      highlights: [
        "Built a dual-engine parser ingesting web articles and YouTube transcripts into a distraction-free reader.",
        "Engineered JWT auth and user-scoped PostgreSQL queries via SQLAlchemy and Alembic for strict tenant isolation.",
        "Designed a resilient Groq LLM pipeline with prompt clamping and fallbacks for summaries and ELI5 tooltips.",
        "Integrated a network-first PWA Service Worker, Ctrl+K full-text search, and native audio playback.",
      ],
      techStack: [
        "Next.js",
        "TypeScript",
        "FastAPI",
        "PostgreSQL",
        "Tailwind CSS",
        "Groq LLM",
      ],
      liveUrl: "https://ai-reading-assistant-rust.vercel.app/",
      githubUrl: "https://github.com/MohitKSharma2174/AI-Reading-Assistant",
      accentColor: "amber",
    },
    {
      slug: "workflow",
      title: "WorkFlow (Global HRMS)",
      shortTitle: "WorkFlow",
      role: "Full-Stack Developer",
      date: "Jun 2026",
      status: "Live",
      oneLiner:
        "16-module mobile-first HRMS unifying onboarding, attendance, statutory payroll, and OKRs.",
      shortSummary:
        "16-module mobile-first enterprise HRMS with 4-role Zustand persona switching, TanStack data grids, and a modular .NET 10 + HotChocolate GraphQL + MediatR CQRS + PostgreSQL backend.",
      highlights: [
        "Built a 16-module mobile-first HRMS unifying onboarding, shift attendance, India statutory payroll, and OKRs.",
        "Implemented 4-role persona switching with persisted Zustand state, TanStack data grids, and client-side jsPDF exports.",
        "Architected a modular .NET 10 backend using HotChocolate GraphQL, MediatR CQRS, FluentValidation, and PostgreSQL.",
        "Decoupled module schemas via dynamic EF Core entity registration with GraphQL telemetry and structured error mapping.",
      ],
      techStack: [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Zustand",
        ".NET 10",
        "GraphQL",
        "PostgreSQL",
      ],
      liveUrl: "https://workflow-hrms-net.vercel.app/",
      githubUrl: "https://github.com/MohitKSharma2174/WorkFlow-HRMS",
      accentColor: "blue",
    },
    {
      slug: "anvaya",
      title: "Anvaya",
      shortTitle: "Anvaya",
      role: "Founder & Lead Developer",
      date: "Feb 2026",
      status: "Live",
      oneLiner:
        "Zero-bundler AI writing workspace with 9 style presets and 30-language translation.",
      shortSummary:
        "Zero-bundler AI writing and 30-language translation workspace backed by a Vercel Serverless OpenAI SDK proxy for OpenRouter, hardened against XSS and duplicate requests.",
      highlights: [
        "Developed a zero-bundler AI writing workspace with 9 style presets and 30-language translation for instant loads.",
        "Built a Vercel Serverless proxy (POST /api/chat) using the OpenAI SDK to keep OpenRouter keys secure server-side.",
        "Hardened the client against XSS and duplicate calls using textContent, in-flight guards, and Ctrl+Enter hotkeys.",
        "Streamlined multilingual editing with bidirectional language/text swapping, auto-detect guards, and live char counts.",
      ],
      techStack: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Node.js (ESM)",
        "OpenAI SDK",
        "OpenRouter API",
        "Vercel",
      ],
      liveUrl: "https://anvaya-ai.vercel.app/",
      githubUrl: "https://github.com/MohitKSharma2174/Anvaya",
      accentColor: "emerald",
    },
  ],
  education: [
    {
      institution: "JECRC University, Jaipur, Rajasthan",
      degree: "B.Tech in Computer Science and Engineering",
      period: "Expected 2027",
      detail: "CGPA: 7.0",
    },
    {
      institution: "Board of Secondary Education, Rajasthan (RBSE)",
      degree: "Senior Secondary & Secondary Education",
      period: "2020 – 2022",
      detail: "Class XII: 79% (2022) · Class X: 84.83% (2020)",
    },
  ],
  certifications: [
    {
      title: "Forest and their Management",
      issuer: "NPTEL",
      date: "Jan 2026",
    },
    {
      title: "Environment and Development",
      issuer: "NPTEL",
      date: "Jul 2025",
    },
    {
      title: "Leadership and Team Effectiveness",
      issuer: "NPTEL",
      date: "Jan 2025",
    },
  ],
};

export const HEATMAP_MONTHS = [
  "DEC",
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
] as const;

export type ActivityLevel = 0 | 1 | 2 | 3 | 4;

export const HEATMAP_PALETTE: Record<ActivityLevel, string> = {
  0: "#161B22",
  1: "#0E4429",
  2: "#006D32",
  3: "#26A641",
  4: "#39D353",
};

/**
 * Deterministic 7x42 contribution intensity matrix (column-major: 42 weeks x 7 days)
 * so SSR and client hydration stay 100% identical with zero runtime randomness.
 */
export function getHeatmapColumns(): ActivityLevel[][] {
  const cols = 42;
  const rows = 7;
  const matrix: ActivityLevel[][] = [];

  for (let c = 0; c < cols; c++) {
    const week: ActivityLevel[] = [];
    for (let r = 0; r < rows; r++) {
      // Create realistic shipping waves around project milestones (Feb, Jun, Nov)
      const wave =
        Math.sin(c * 0.42 + r * 0.65) +
        Math.cos((c - 10) * 0.28 - r * 0.4) * 0.7;
      const hash = ((c * 37 + r * 17 + (c ^ r) * 13) % 19) / 19;
      const sprintBoost =
        (c >= 6 && c <= 12) || (c >= 20 && c <= 27) || c >= 34 ? 0.42 : 0;
      const score = wave * 0.38 + hash * 0.65 + sprintBoost;

      let level: ActivityLevel = 0;
      if (score > 1.25) level = 4;
      else if (score > 0.98) level = 3;
      else if (score > 0.7) level = 2;
      else if (score > 0.45) level = 1;

      week.push(level);
    }
    matrix.push(week);
  }

  return matrix;
}
