import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { PORTFOLIO } from "@/data/portfolio";
import { SoundProvider } from "@/components/sound/SoundProvider";
import { IntroProvider } from "@/components/motion/IntroContext";
import { BlueprintShell } from "@/components/layout/BlueprintShell";
import { HitAssistant } from "@/components/assistant/HitAssistant";
import { WakingHitGate } from "@/components/assistant/WakingHitGate";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mohit Kumar Sharma — Full-Stack & AI Software Engineer",
    template: `%s · ${PORTFOLIO.profile.name}`,
  },
  description:
    "B.Tech CSE '27 developer building full-stack web apps and AI tools including AARC, Anvaya, and WorkFlow.",
  openGraph: {
    title: "Mohit Kumar Sharma — Full-Stack & AI Software Engineer",
    description:
      "B.Tech CSE '27 developer building full-stack web apps and AI tools including AARC, Anvaya, and WorkFlow.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Mohit Kumar Sharma — Full-Stack & AI Software Engineer",
    description:
      "B.Tech CSE '27 developer building full-stack web apps and AI tools including AARC, Anvaya, and WorkFlow.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#08080A] text-[#F4F4F5] font-sans selection:bg-amber-500/25 selection:text-amber-200">
        <SoundProvider>
          <IntroProvider>
            <BlueprintShell>{children}</BlueprintShell>
            <HitAssistant />
            <WakingHitGate />
          </IntroProvider>
        </SoundProvider>
      </body>
    </html>
  );
}
