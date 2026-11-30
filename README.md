# Mohit Kumar Sharma — Developer Portfolio

Sleek dark-mode blueprint developer portfolio featuring collaborative Figma-style cursor construction animations, synthesized native Web Audio UI/scroll acoustics, and **Hit** — a reactive top-center guide pill.

## Highlights

- **Figma Multiplayer Cursor Construction:** On first load and scroll-by-scroll across sections (`01` Introduction through `06` Connect & Contact) and `/projects`, labeled cursors drag `W × H` wireframe bounding boxes and type headings character-by-character with zero layout shift, `Escape`/click skip, and `prefers-reduced-motion` support.
- **Tactile Web Audio Sound Engine:** Zero-asset synthesized audio (`AudioContext` + compressor-routed master gain) pairing scroll ticks, key clicks, wireframe snaps, pill hovers, and assistant interactions with a one-click `SOUND` mute control.
- **Reactive Guide (`Hit`):** Top-center dynamic pill with animated eyes tracking viewport progress, **Guided Tour** (7 stops on `/`), client-side scripted **Ask Hit** Q&A powered strictly from `src/data/portfolio.ts`, end-of-page **That's a Wrap** summary, grab-and-shake physics, idle sleep/wake, eye pokes, G-force scroll speedometer, and copy-email heart sparks.
- **Dark Blueprint Project Showcase:** Case study modal deep dives for **AARC**, **WorkFlow (Global HRMS)**, and **Anvaya** alongside a live GitHub repo count, coding fundamentals strip, 42-week heatmap matrix, and in-place skill pill morphing.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Audio:** Web Audio API (100% synthesized client-side)

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. To serve your personal files locally and in production, place:

- `public/Mohit-Kumar-Sharma-Resume.pdf` — served by Hero & Contact Resume buttons.
- `public/avatar.jpg` — optional profile photo (falls back cleanly to the `MKS` geometric monogram when absent).

Production build check:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Vercel Deployment

Zero environment variables, external databases, or API keys are required (`Hit` Q&A runs client-side against static portfolio data, and GitHub's public profile endpoint degrades silently to `"10+"` if rate-limited). Import the repository directly into Vercel with standard Next.js defaults (`npm run build`).
