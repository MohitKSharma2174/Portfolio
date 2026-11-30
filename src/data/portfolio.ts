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
    linkedin: "https://linkedin.com/in/mohitksharma2174",
    resumeUrl: "/Mohit-Kumar-Sharma-Resume.pdf",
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
      items: ["C++", "C", "Python", "Java", "TypeScript", "JavaScript"],
    },
    {
      key: "fullstack-ai",
      label: "FULL-STACK & AI",
      title: "Full-Stack & AI",
      items: [
        "Next.js",
        "React",
        "FastAPI",
        "PostgreSQL",
        "Tailwind CSS",
        "HTML",
        "CSS",
        "Groq LLM",
      ],
    },
    {
      key: "core-cs",
      label: "CORE CS & DSA",
      title: "Core CS & DSA",
      items: [
        "Data Structures & Algorithms",
        "OOP",
        "Operating Systems",
        "DBMS",
        "Computer Networks",
        "LeetCode",
        "CodeChef",
        "TakeUForward",
      ],
    },
    {
      key: "tools",
      label: "TOOLS & WORKFLOW",
      title: "Tools & Workflow",
      items: ["Git", "GitHub", "VS Code"],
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
        "Distraction-free AI reading companion ingesting web articles and YouTube transcripts with summaries, inline ELI5 definitions, vocabulary vault, and audio playback.",
      highlights: [
        "Built a distraction-free reading app ingesting web articles and YouTube transcripts with AI summaries, inline ELI5 definitions, a vocabulary vault, and audio playback.",
        "Engineered multi-tenant JWT authentication, PostgreSQL data isolation, full-text search, and a resilient Groq LLM pipeline with FastAPI and Next.js.",
      ],
      techStack: [
        "Next.js",
        "TypeScript",
        "FastAPI",
        "PostgreSQL",
        "Tailwind CSS",
        "Groq LLM",
      ],
      liveUrl: "",
      githubUrl: "https://github.com/MohitKSharma2174",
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
        "Enterprise HRMS automating 40+ HR workflows with an AI HR Copilot.",
      shortSummary:
        "Mobile-friendly enterprise HR platform automating 40+ workflows with role-based dashboards for 4 user types and an AI HR Copilot.",
      highlights: [
        "Built a mobile-friendly HR platform to automate 40+ daily tasks like attendance tracking and leave approvals.",
        "Created an AI HR Copilot to instantly answer employee questions, saving HR teams an estimated 5+ hours per week.",
        "Implemented secure role-based access control delivering tailored dashboards for 4 distinct user roles (Employee, Manager, HR, Admin).",
      ],
      techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
      liveUrl: "https://workflow-hrms-net.vercel.app/",
      githubUrl: "https://github.com/MohitKSharma2174",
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
        "Real-time grammar enhancement and 30+ language translation platform.",
      shortSummary:
        "Web and mobile-ready real-time grammar correction and 30+ language translation platform with 30% lower processing latency.",
      highlights: [
        "Built a web and mobile app providing real-time grammar correction and multi-language translation.",
        "Engineered core frontend and backend flows processing 100+ translation requests across 30+ languages while reducing processing delay by 30%.",
      ],
      techStack: ["HTML", "CSS", "JavaScript"],
      liveUrl: "https://anvaya-ai.vercel.app/",
      githubUrl: "https://github.com/MohitKSharma2174",
      accentColor: "emerald",
    },
  ],
  education: [
    {
      institution: "JECRC University, Jaipur",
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
