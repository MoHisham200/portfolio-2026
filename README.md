# Mohamed Hisham Portfolio

The portfolio of Mohamed Hisham, a WordPress, e-commerce and front-end developer: real client stores shown in their own brand colours, on a dark, code-flavoured site.

**Live site:** coming soon (Vercel).

![Home page: headline, portrait and platform marks on a dark background with a lime accent](docs/readme/home.webp)

![Work page: delivery numbers, platform filters and project cards in each store's own colours](docs/readme/work.webp)

## Features

**Pages**

- Home, Work, a static page per project, About and Contact.
- 404 and error pages with a working terminal (`ls`, `cd`, `help` and more).
- A command palette (Ctrl+K or ⌘K) that finds pages and projects.

**Work**

- 2,000+ sites delivered, shown as a selected sample of live projects, filtered by platform and searchable in English, Arabic or by address. Gallery and Index views, both kept in the URL.
- Each project has desktop and phone screenshots, its brand colours, a live link and its own Open Graph image.
- Separate sections for portfolio websites and custom code.

**Motion**

- GSAP with ScrollTrigger and Lenis smooth scroll, loaded after first paint.
- Sections layer over each other on scroll, and routes change with view transitions.
- Five canvas background scenes, one per kind of section, and a custom cursor (mouse and trackpad only).
- Touch screens, small screens and slow connections get a short CSS-only intro (no GSAP wait) and no smooth scroll.
- `prefers-reduced-motion` is respected.

**Accessibility and SEO**

- Focus trap in the mobile menu, a skip link, visible focus rings and inline form errors.
- Every page is prerendered to real HTML (content, title, description, canonical, Open Graph and Twitter tags) and then hydrates.
- `sitemap.xml`, `robots.txt`, a web manifest and Person JSON-LD.

**Contact form**

A three-step project builder that posts to `/api/contact`, which emails the brief through Resend. If sending fails, the same brief opens in WhatsApp.

**Mini Mohamed (site assistant)**

- A pixel portrait of Mohamed docked bottom-left (built from the hero cut-out by `scripts/assistant-avatar.mts`). It breathes, blinks, talks while a reply types out and reacts to the pointer.
- Scripted answers only: no AI, no API key, no cost. Chips walk a tree of flows (the work by platform, services, a three-question platform picker, the process, start a project, WhatsApp, copy email), and typed questions are matched by English and Arabic keywords.
- English or Arabic (right to left). Prices are never quoted. Unknown questions get an honest "Mohamed answers this himself" with WhatsApp, email and a leave-a-message form (posts to `/api/contact`).
- Every line lives in `src/data/assistant.ts`. Edit it there.

## Tech stack

- React 19, [Vite](https://vite.dev) and [React Router](https://reactrouter.com) v7 in framework mode (`ssr: false`, every route prerendered)
- TypeScript
- Tailwind CSS 4 (`@tailwindcss/vite`)
- GSAP, ScrollTrigger and `@gsap/react`
- Lenis
- sharp for build-time images (AVIF + WebP), Playwright for the screenshot pipeline
- Vercel Functions in `/api` (none public yet)

## Getting started

Requires Node.js 22.12 or newer. Works the same on Windows, macOS and Linux.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The first `npm run dev` (or `build`) generates the image variants in `public/_img/`, which takes about two minutes; later runs only encode what changed.

To check the production build locally:

```bash
npm run build     # prerenders every page into build/client
npm run preview   # serves build/client like Vercel does (clean URLs, real 404)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server (pages and `/api` functions) on port 3000 |
| `npm run build` | Prerender every page to `build/client`, then inline CSS and write the sitemap, robots, manifest and `404.html` |
| `npm run preview` | Serve `build/client` the way Vercel will |
| `npm run typecheck` | Generate route types and run TypeScript |
| `npm run lint` | ESLint |
| `npm run images` | Make AVIF + WebP variants of the photos and screenshots, the About mosaic sprite and the assistant's pixel avatar (runs before `dev` and `build`) |
| `npm run scrape:projects` | Scrape the client sites, then run `build:work` |
| `npm run build:work` | Apply overrides and generate thumbnails and OG images |
| `npm run capture:showcase` | Capture the portfolio showcase, then run `build:work` |

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
|---|---|
| `VITE_SITE_URL` | Public URL without a trailing slash. Read at build time for canonical links, Open Graph and Twitter images, the sitemap, robots and JSON-LD. Defaults to `http://localhost:3000`. |

Secrets for `/api` functions go in `.env.local` without the `VITE_` prefix (anything prefixed `VITE_` ends up in the browser bundle).

## API functions (`/api`)

Each file in `api/` is a [Vercel Function](https://vercel.com/docs/functions): `api/health.ts` is served at `/api/health`. Use the Web-standard form:

```ts
export default {
  async fetch(request: Request) {
    return Response.json({ ok: true });
  },
};
```

- **Locally (Windows included):** `npm run dev` runs them through a small Vite middleware (`scripts/vite-api.ts`); no Vercel CLI needed. Try `curl http://localhost:3000/api/health`.
- **With the Vercel CLI (optional, not needed):** `npx vercel dev` should also run them once the project is linked to Vercel; not tested yet.
- **Deployed:** Vercel picks them up automatically. `vercel.json` sets the build command, the output directory (`build/client`) and clean URLs.

## Project structure

```text
api/         Vercel Functions (one file per endpoint)
data/        project links, scraped data, hand-written overrides, services
docs/        design decisions (DESIGN.md) and asset notes
public/      images, project screenshots and showcase screenshots (public/_img is generated)
scripts/     Playwright and sharp pipeline, image variants, postbuild, the /api dev middleware
src/
  app/         root.tsx (document shell), routes.ts, one page.tsx per route, 404 and error pages
  components/  UI, grouped by page and by concern
  generated/   images.json (image sizes and blur placeholders, from npm run images)
  lib/         motion, GSAP setup, site config, metadata, work data
  styles/      design tokens, theme, fonts and base styles
  types/       shared types
react-router.config.ts   prerender list (every page and every project)
vite.config.ts           Vite plugins (React Router, Tailwind, /api in dev)
```

Design tokens and decisions are documented in [docs/DESIGN.md](docs/DESIGN.md).

## The project pipeline

The Work pages are built from data that a script collects from the live sites.

1. Add a URL to `data/project-links.txt`, one per line.
2. Install the browser once: `npx playwright install chromium`.
3. Run `npm run scrape:projects` (then `npm run images` for the new screenshots). To re-scrape one site, pass part of its URL:

   ```bash
   npm run scrape:projects -- mujaddid
   ```

For each link the scraper checks that the site is alive, detects its platform, extracts its identity and content, and takes desktop and mobile screenshots. It writes:

- `data/projects.json`: projects grouped by platform, typed by `src/types/project.ts`
- `data/excluded.json`: links that were skipped, with the reason
- `public/projects/<slug>/`: screenshots

Slow hosts can be given longer with the `NAV_TIMEOUT` variable (milliseconds).

### Overrides

`data/project-overrides.json` holds hand-written copy, keyed by project slug. Its values win over scraped ones, so a re-scrape does not undo manual edits.

```json
{
  "de-online": {
    "name": "DE",
    "industry": "Hair & body care",
    "country": "Saudi Arabia",
    "categories": ["Hair care", "Skin care", "Body care"],
    "description": "..."
  }
}
```

Supported fields: `name`, `nameAr`, `description`, `delivered`, `industry`, `country`, `language`, `platform`, `categories` and `year`. After editing only this file, run `npm run build:work`.

The showcase sources are listed in `scripts/capture-showcase.mts`. One of them is captured from a sibling folder on the author's machine, so `capture:showcase` needs that folder.

## Credits

- Design and development: [Mohamed Hisham](https://github.com/MoHisham200), built with Claude Code.
- Fonts: Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono and Readex Pro, self-hosted via [Fontsource](https://fontsource.org).
- Agent design skills in `.claude/skills/` by [Emil Kowalski](https://github.com/emilkowalski/skills), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) and [Paul Bakaus](https://github.com/pbakaus/impeccable), under their own licences: see [.claude/licenses](.claude/licenses/README.md).
- Project screenshots, names and logos belong to their respective owners.

No licence is granted for this site's code, photos or copy.
