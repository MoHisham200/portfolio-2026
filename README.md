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
- Touch screens, small screens and slow connections skip the intro loader and smooth scroll.
- `prefers-reduced-motion` is respected.

**Accessibility and SEO**

- Focus trap in the mobile menu, a skip link, visible focus rings and inline form errors.
- Page metadata, `sitemap.xml`, `robots.txt`, a web manifest and Person JSON-LD.

**Contact form**

There is no backend. A valid form opens a pre-written message in WhatsApp or in the visitor's email app.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- GSAP, ScrollTrigger and `@gsap/react`
- Lenis
- sharp for images, Playwright for the screenshot pipeline

## Getting started

Requires Node.js 22.18 or newer (the pipeline scripts run TypeScript files directly).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run scrape:projects` | Scrape the client sites, then run `build:work` |
| `npm run build:work` | Apply overrides and generate thumbnails and OG images |
| `npm run capture:showcase` | Capture the portfolio showcase, then run `build:work` |

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public URL without a trailing slash. Used for canonical links, Open Graph and Twitter images, the sitemap, robots and JSON-LD. Defaults to `http://localhost:3000`. |

## Project structure

```text
data/        project links, scraped data, hand-written overrides, services
docs/        design decisions (DESIGN.md) and asset notes
public/      images, project screenshots and showcase screenshots
scripts/     Playwright and sharp pipeline
src/
  app/         routes and metadata files
  components/  UI, grouped by page and by concern
  lib/         motion, GSAP setup, site config, work data
  styles/      design tokens, theme and base styles
  types/       shared types
```

Design tokens and decisions are documented in [docs/DESIGN.md](docs/DESIGN.md).

## The project pipeline

The Work pages are built from data that a script collects from the live sites.

1. Add a URL to `data/project-links.txt`, one per line.
2. Install the browser once: `npx playwright install chromium`.
3. Run `npm run scrape:projects`. To re-scrape one site, pass part of its URL:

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
- Fonts: Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono and Readex Pro, via `next/font`.
- Agent design skills in `.claude/skills/` by [Emil Kowalski](https://github.com/emilkowalski/skills), [Leonxlnx](https://github.com/Leonxlnx/taste-skill) and [Paul Bakaus](https://github.com/pbakaus/impeccable), under their own licences: see [.claude/licenses](.claude/licenses/README.md).
- Project screenshots, names and logos belong to their respective owners.

No licence is granted for this site's code, photos or copy.
