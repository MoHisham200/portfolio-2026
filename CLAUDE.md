# Mohamed Hisham - Portfolio

Personal portfolio. React 19 + Vite + React Router v7 (framework mode, pre-rendered pages) + TypeScript + Tailwind 4, `src/` dir, npm. Serverless endpoints in `/api` as Vercel Functions.
The Next.js build was ported to this stack on the `vite-migration` branch (last Next build tagged `next-final`). There is no Next.js code left: do not add any.

## PERMANENT DECISIONS (never change without Mohamed's explicit approval)

- **Owner:** Mohamed Hisham - WordPress & E-commerce / Front-end Developer & vibe coder. Egypt / Remote. 5+ years of experience.
- **Language:** English only.
- **Theme:** Dark mode. Identity palette: deep dark/black + white + a light neon lime-green accent, used with liquid glass and soft blends. Calm, easy on the eyes. Navy blue and red are NOT part of the identity (removed completely). Other accent colors are allowed ONLY for specific sections/elements (e.g. a project's own brand identity in Work), never as the site identity.
- **Style:** Modern, developer/code-flavored, distinctive typography. MUST NOT look like a generic AI-generated site (no default purple gradients, no generic glowing blobs). Backgrounds must be interactive and alive.
- **Motion:** Smooth, sections layering into each other on scroll (GSAP ScrollTrigger + Lenis). Calm navigation like sula.ink. Always respect `prefers-reduced-motion`.
- **Pages:** Home, Work, About, Contact + premium header & footer.
- **Work is the MOST important part:** grouped by platform (Salla, Zid, Shopify, WordPress, EasyOrder, Rekaz, Custom code, Vibe coding). Each project is shown in its own brand identity with desktop + mobile previews and a live link.
- **Responsive:** Fully responsive, mobile-first quality.
- **Design skills are MANDATORY.** These rules apply to every section you build or change. Skipping a step is only allowed if you say why in the report.
  - **Before building or changing ANY section:**
    1. Read `graphify-out/GRAPH_REPORT.md` to see where things live (use `graphify query` / `graphify def` / `graphify importers` for details). Run `graphify update .` after code changes.
    2. Run `/hallmark` in custom mode with our tokens to set the direction.
    3. Find 2-3 starting points and say which one you adapt and why. Search **21st** (21st MCP `search`) and the references: reactbits.dev, aceternity.com, magicui.design, 21st.dev. Also check Mohamed's Pinterest board of ideas: https://www.pinterest.com/search/pins/?q=interactive%20web%20design%20portfolio. Open it with the Playwright MCP, skim 20-30 pins and note which idea you take. If Pinterest needs a login, say so and continue.
    4. Use **Context7** for any library API (Vite, React Router v7, GSAP, Lenis, Tailwind 4, Resend, ...). Never write library code from memory.
  - **While building:** gsap-skills for every GSAP line. Emil skills (emil-design-eng, animate, choreograph, interrupt-ui, ...) for motion and hover timing. taste-skill + impeccable for layout and typography. hairline only where a line figure earns its place.
  - **After building:** run `/unslop` on the changed page, then `/hallmark audit`, then `web-design-guidelines`, then take Playwright MCP screenshots at 1440px and 390px. Fix everything flagged before saying it is done.
  - **Reporting:** Every report to Mohamed ends with a "Skills used" list (skill -> what it changed). A step with no skill used must say why.
  - **Never paste** a 21st / React Bits / Aceternity / Magic UI component as-is: restyle it fully to our tokens.
  - Astryx is reference only (global CLI): never install its packages here.
- **Never change the look or behaviour of any element Mohamed did not name in the current request.** Performance work may change HOW something is drawn, never what it looks like. If a performance fix needs a visible change, ask Mohamed first and show before/after screenshots.
- **Stack (decided by Mohamed):** React 19 + Vite + React Router v7 (framework mode, pre-rendered pages) + TypeScript + Tailwind 4 + GSAP + ScrollTrigger + Lenis. Serverless endpoints live in `/api` as Vercel Functions.
- **React Bits Pro is NOT available:** rebuild premium effects from scratch. React Bits free components are copied (TS + Tailwind) into `src/components/reactbits` only when needed.
- **Hosting:** GitHub now, Vercel later.

## Stack & conventions

Keep the same structure and names unless Mohamed approves a change. Check APIs with Context7 (React Router v7, Vite, Tailwind 4, GSAP, Lenis).

- **Routing (React Router v7, framework mode):** `react-router.config.ts` (`appDirectory: "src/app"`, `ssr: false`, `prerender` = every static route + every `/work/:slug` from `data/projects.json` + `/404`). Routes are mapped explicitly in `src/app/routes.ts` to the same files the Next build had (`page.tsx`, `work/[slug]/page.tsx`, ...). `src/app/root.tsx` is the document shell (was `layout.tsx`) with the root `ErrorBoundary` (404 -> `not-found.tsx`, anything else -> `error.tsx`). The `*` route is the 404 page. No server at runtime: no `action`/`headers`; browser-only code goes in effects so prerendering works.
- **Navigation:** link internally with `TransitionLink` / `Button href` (React Router `<Link>` routed through a view transition, `prefetch="intent"`). `useLocation` / `useNavigate` from `react-router`. Scroll is owned by `TransitionProvider` (no `<ScrollRestoration />`). Entrance animations wait for `onPageReady()` from `src/lib/page-events.ts`.
- **Metadata:** each route exports `meta` built with `pageMeta()` from `src/lib/metadata.ts` (title, description, canonical, OG, Twitter, OG image, absolute URLs). The deepest route's meta wins (no merging), so `pageMeta` always returns the full set. JSON-LD is `PersonJsonLd` in `root.tsx`.
- **Build output:** `npm run build` = `react-router build` + `scripts/postbuild.mts` (inlines the CSS into each page, writes `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, copies `/404` to `404.html`, lists every prerendered page). Output: `build/client` (static). `npm run preview` serves it like Vercel (clean URLs, real 404).
- **Site URL:** `VITE_SITE_URL` (build time, see `.env.example`), read through `site.url` in `src/lib/site.ts`.
- **Images:** never `<img>` for a picture under `/public` that the pipeline knows: use `<Img>` from `src/components/media/Img.tsx` (`fill`, `sizes`, `priority`, `placeholder="blur"`, like next/image had). `npm run images` (`scripts/build-images.mts`, runs before dev and build) writes AVIF + WebP variants to `public/_img/` (git-ignored) and sizes + blur placeholders to `src/generated/images.json` (committed). Width/format rules are shared in `src/lib/image-rules.ts`. A new or changed screenshot or photo needs `npm run images`. The Home hero portrait is made by `npm run hero:portrait` (`scripts/hero-portrait.mts`, reads `raw/` only, writes `public/images/me/hero-portrait-cutout.webp` and `hero-rim-cutout.webp`). `npm run images` also packs the About mosaic sprite (`scripts/mosaic-atlas.mts` -> `public/_img/about/mosaic.webp` + `src/generated/mosaic.json`).
- **Fonts:** self-hosted `@fontsource-variable` packages in `src/styles/fonts.css` (same `--font-bricolage` / `--font-schibsted` / `--font-jetbrains` variables, metric-matched fallbacks, `font-display: swap`); Latin files preloaded via `links` in `root.tsx`. Arabic names use `arabic.className` (`src/lib/arabic-font.ts`, Readex Pro Arabic subset).
- **Lazy code:** `React.lazy` + `Suspense` (e.g. mobile menu, command palette in `Header.tsx`). The motion runtime is loaded on demand by `loadMotion()`.
- **Serverless (`/api`):** one file per endpoint, Web-standard `export default { fetch(request) }` (or `GET`/`POST` exports). Locally `npm run dev` serves them through `scripts/vite-api.ts` (no Vercel CLI needed on Windows). Secrets in `.env.local`, read with `process.env`, never prefixed `VITE_`. `vercel.json` sets the output dir and clean URLs.
- Animation: GSAP + ScrollTrigger, registered globally in `src/lib/gsap.ts` (import `gsap`, `ScrollTrigger`, `useGSAP` from `@/lib/gsap`). Use `useGSAP` in React components and `gsap.matchMedia()` / `prefersReducedMotion()` for reduced-motion handling.
- Smooth scroll: Lenis via `src/components/providers/SmoothScroll.tsx`, driven by `gsap.ticker` and synced with ScrollTrigger. Disabled when reduced motion is preferred.
- Design system: tokens in `src/styles/` (tokens.css, theme.css, base.css, fonts.css), decisions in `docs/DESIGN.md`. Primitives in `src/components/ui`. Tailwind 4 via `@tailwindcss/vite`; its default colour palette is removed - use system colours only.
- Work data: `npm run scrape:projects` (Playwright, run with `tsx`) reads `data/project-links.txt` and writes `data/projects.json` (grouped by platform, typed by `src/types/project.ts`), `data/excluded.json` and screenshots in `public/projects/<slug>/`. Hand-written names, industries and descriptions live in `data/project-overrides.json` and win over scraped fields. Pass a substring to re-scrape one site. `npm run capture:showcase` does the same for the portfolio showcase (`data/showcase.json`, `public/showcase/`). Services live in `data/services.json`. Then `npm run images`.
- Checks: `npm run typecheck` (route types + tsc), `npm run lint` (ESLint flat config: JS + TS + React hooks).
- Ask Mohamed before adding any new library.
- `raw/` holds Mohamed's original photos. NEVER delete or modify it.
