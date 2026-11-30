# Mohit Kumar Sharma — Developer Portfolio

Sleek dark-mode blueprint developer portfolio built with **Next.js (App Router)** featuring collaborative Figma-style multiplayer cursor construction animations, synthesized native Web Audio UI and scroll acoustics, and **Hit** — a reactive top-center guide pill.

## Highlights

- **Figma Multiplayer Cursor Construction:** On first load and scroll-by-scroll across Home sections (`01` Introduction through `06` Connect & Contact) and `/projects`, labeled cursors drag `W × H` wireframe bounding boxes and type headings character-by-character with zero layout shift, click/`Escape` instant skip, and `prefers-reduced-motion` support.
- **Tactile Web Audio Sound Engine:** Zero-asset synthesized audio (`AudioContext` routed into master gain + dynamics compressor) pairing scroll ticks, key clicks, wireframe snaps, pill hovers, and assistant interactions with a top-right `SOUND` toggle.
- **Reactive Guide (`Hit`):** Top-center dynamic pill with expressive eyes tracking viewport progress, **Guided Tour** (7 stops across `/`), client-side scripted **Ask Hit** Q&A grounded in `src/data/portfolio.ts`, end-of-page **That's a Wrap** card, grab-and-shake physics, 10s idle sleep/wake, eye-poke reactions, G-force scroll speedometer, and copy-email heart sparks.
- **Dark Blueprint Showcase:** Dedicated `/projects` route and accessible `ProjectModal` deep dives for **AARC**, **WorkFlow (Global HRMS)**, and **Anvaya**, paired with live GitHub public repo count, 42-week activity heatmap, and in-place skill pill morphing.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Audio:** Web Audio API (100% client-side synthesized acoustics)

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Optional personal assets in `public/`:

- `public/Mohit-Kumar-Sharma-Resume.pdf` — served by Hero & Contact Resume buttons.
- `public/avatar.jpg` — profile photo (automatically falls back to the geometric `MKS` monogram when absent).

Production verification:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Vercel Deployment

Zero environment variables, databases, or API keys are required (`Ask Hit` Q&A runs entirely client-side from static portfolio data, and GitHub's public profile endpoint degrades silently to `"10+"` if offline or rate-limited). Import the repository directly into Vercel with standard Next.js build settings (`npm run build`).
