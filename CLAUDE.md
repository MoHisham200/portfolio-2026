# Mohamed Hisham - Portfolio

Personal portfolio. Next.js (App Router) + TypeScript + Tailwind CSS, `src/` dir, npm.
See [AGENTS.md](AGENTS.md): this Next.js version has breaking changes - read `node_modules/next/dist/docs/` before writing Next code.

## PERMANENT DECISIONS (never change without Mohamed's explicit approval)

- **Owner:** Mohamed Hisham - WordPress & E-commerce / Front-end Developer & vibe coder. Egypt / Remote. 5+ years of experience.
- **Language:** English only.
- **Theme:** Dark mode. Identity palette: deep dark/black + white + a light neon lime-green accent, used with liquid glass and soft blends. Calm, easy on the eyes. Navy blue and red are NOT part of the identity (removed completely). Other accent colors are allowed ONLY for specific sections/elements (e.g. a project's own brand identity in Work), never as the site identity.
- **Style:** Modern, developer/code-flavored, distinctive typography. MUST NOT look like a generic AI-generated site (no default purple gradients, no generic glowing blobs). Backgrounds must be interactive and alive.
- **Motion:** Smooth, sections layering into each other on scroll (GSAP ScrollTrigger + Lenis). Calm navigation like sula.ink. Always respect `prefers-reduced-motion`.
- **Pages:** Home, Work, About, Contact + premium header & footer.
- **Work is the MOST important part:** grouped by platform (Salla, Zid, Shopify, WordPress, EasyOrder, Rekaz, Custom code, Vibe coding). Each project is shown in its own brand identity with desktop + mobile previews and a live link.
- **Responsive:** Fully responsive, mobile-first quality.
- **Design skills:** Use the installed design skills (emil, taste, impeccable in `.claude/skills/`) for every UI decision.
- **React Bits Pro is NOT available:** rebuild premium effects from scratch. React Bits free components are copied (TS + Tailwind) into `src/components/reactbits` only when needed.
- **Hosting:** GitHub now, Vercel later.

## Stack & conventions

- Animation: GSAP + ScrollTrigger, registered globally in `src/lib/gsap.ts` (import `gsap`, `ScrollTrigger`, `useGSAP` from `@/lib/gsap`). Use `useGSAP` in React components and `gsap.matchMedia()` / `prefersReducedMotion()` for reduced-motion handling.
- Smooth scroll: Lenis via `src/components/providers/SmoothScroll.tsx`, driven by `gsap.ticker` and synced with ScrollTrigger. Disabled when reduced motion is preferred.
- Design system: tokens in `src/styles/` (tokens.css, theme.css, base.css), decisions in `docs/DESIGN.md`. Primitives in `src/components/ui`. Tailwind's default colour palette is removed - use system colours only.
- Page transitions: link internally with `TransitionLink` / `Button href` (routes through a view transition). Entrance animations wait for `onPageReady()` from `src/lib/page-events.ts`.
- Images: `sharp` is installed for Next image optimization.
- Work data: `npm run scrape:projects` (Playwright) reads `data/project-links.txt` and writes `data/projects.json` (grouped by platform, typed by `src/types/project.ts`), `data/excluded.json` and screenshots in `public/projects/<slug>/`. Hand-written names, industries and descriptions live in `data/project-overrides.json` and win over scraped fields. Pass a substring to re-scrape one site. `npm run capture:showcase` does the same for the portfolio showcase (`data/showcase.json`, `public/showcase/`). Services live in `data/services.json`.
- Ask Mohamed before adding any new library.
- `raw/` holds Mohamed's original photos. NEVER delete or modify it.
