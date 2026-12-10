# Redesign: audit and direction

Locked and unchanged: `#0B0C0B` / `#F2F4F0` / `#B9F26B`, Bricolage Grotesque / Schibsted Grotesk / JetBrains Mono, the `<MH/>` logo, English, dark. Everything else is open. Where this file disagrees with [DESIGN.md](DESIGN.md), this file wins; DESIGN.md gets rewritten when the redesign ships.

## 1. How the audit was done

- Screenshots of `/`, `/work`, `/work/aqua-leaf`, `/about`, `/contact` at 1440×900 and 390×844, screen by screen, on the dev server (Playwright library).
- `hallmark` linter on each rendered route at its default widths.
- `unslop`, report only: its checklist read against the screenshots and code.
- `impeccable` critique: written by hand. Its engine could not be downloaded, so its detector and scoring did not run.

| Route | Hallmark FAIL | REFLEX | WARN |
|---|---|---|---|
| `/` | 2 | 5 | 2 |
| `/work` | 2 | 3 | 2 |
| `/work/aqua-leaf` | 0 | 4 | 2 |
| `/about` | 4 | 3 | 1 |
| `/contact` | 2 | 3 | 1 |

Worth acting on: About's main button sits below the 1280×800 fold and its hero runs past 1920×1080; form field edges on Contact are 1.21:1 (they need 3:1); several screens carry 120–140 words.

## 2. The one problem under all the others

Every page is built from the same block: a large Bricolage headline bottom-left or top-left, a grey paragraph beside it, then rounded dark panels, on the same pixel field, sliding over each other with the same `Stack`. Swap the headline and Home, About and Contact are the same page.

## 3. Page by page

### Everywhere

| What reads as generic or broken | File |
|---|---|
| Header is a floating glass pill-bar with logo, four links, lime pill. The most common AI header there is. | `src/components/layout/Header.tsx` |
| Footer is a giant "tell me about it" statement, two pills, four tiny mono-labelled columns. It repeats identically under every page. | `Footer.tsx`, `FooterStatement.tsx` |
| Transition is a flat grey curtain with a path in small mono. | `src/components/transition/TransitionProvider.tsx` |
| Cursor is the dot-and-ring found on thousands of portfolios. | `src/components/cursor/Cursor.tsx` |
| One background, reacting to the mouse everywhere, usually too faint to notice and then oddly placed over text. | `src/components/background/FieldBackground.tsx` |
| Hovers are a 2px lift or a colour change. | `ui/Button.tsx`, `contact/ContactCards.tsx`, `home/Services.tsx` |
| Mono "path" labels (`~/work`, `~/stores`) as eyebrows, and tiny square dots as decoration. | `home/Services.tsx`, `home/FeaturedWork.tsx`, `about/HowIWork.tsx` |

### Home (`src/app/page.tsx`)

| Problem | File |
|---|---|
| Name, three roles, paragraph, two pills, portrait on the right: the default developer hero. Nothing proves programming. On a phone the photo is below the fold. | `home/Hero.tsx` |
| Platforms are a text marquee with no logos. | `home/PlatformStrip.tsx` |
| "5+ / 40+ / KSA Egypt Gulf" counter row. 40+ contradicts 37 on Work, and both undersell 2,000+. | `home/Stats.tsx` |
| Four near-identical glass cards with tag chips. | `home/Services.tsx` |
| "Four steps" process cards: any agency's page. The horizontal track cuts cards off mid-word. | `home/Process.tsx` |

### Work (`src/app/work/page.tsx`)

| Problem | File |
|---|---|
| Hero spends a full screen on a headline and three counters (37 / 4 / 2) before any work shows. | `work/WorkHero.tsx` |
| 37 cards of the same recipe: about 14 desktop screens, 20,000px on a phone. No way to scan, search or compare. | `work/WorkIndex.tsx`, `work/ProjectCard.tsx` |
| The count reads as the whole career. | `app/work/page.tsx` |

### Project page (`src/app/work/[slug]/page.tsx`)

| Problem | File |
|---|---|
| Brand colour appears only in the hero glow and one button; below it is the site's dark template. | `app/work/[slug]/page.tsx` |
| The description is printed twice. "What I delivered" is a four-bullet list. | same |
| **Bug:** the full-page screenshot contains the store's own `LOADING` placeholders and long blank areas (seen on `aqua-leaf`). Lazy images had not loaded when it was captured. Check every project and recapture. | `scripts/scrape-projects.mts`, `public/projects/` |

### About (`src/app/about/page.tsx`)

| Problem | File |
|---|---|
| Hero repeats Home's split. Portrait is cut by the fold, the button is below it. | `about/AboutHero.tsx` |
| Story, timeline, skills, principles: four sections in one rhythm. | `about/Story.tsx`, `Timeline.tsx`, `HowIWork.tsx` |
| Skills are four columns of text chips, no marks, no sense of depth. | `about/Skills.tsx` |

### Contact (`src/app/contact/page.tsx`)

| Problem | File |
|---|---|
| The form, the point of the page, starts on the second screen. | `contact/ContactHero.tsx` |
| Four stacked link cards beside a generic form. | `contact/ContactCards.tsx`, `ContactForm.tsx` |
| "Available" pulsing dot. | `contact/ContactHero.tsx` |

## 4. New layout language, one per page

| Page | Idea | Grid | Rhythm | Type | Background |
|---|---|---|---|---|---|
| Home | **Editorial + proof I code.** The page demonstrates instead of describing. | 12 columns, broken on purpose: full-bleed demos between narrow text columns | Alternates one loud screen, one working demo | Display at full size twice only; mono only inside real code | Pixel field in the hero, then a different scene per demo |
| Work | **Dense index + gallery.** Find any project in seconds. | A table (name, platform, industry, market) with a large preview that follows the row; toggle to a wall of screens | Tight and even, no hero | Small: 14–20px rows, one modest title | Static ruled grid; the previews are the colour |
| Project | **Case study in the client's brand.** Their colour is the ground, not an accent. | Sticky facts rail, wide scrolling evidence | Chapters: the business, the build, the screens | Display for the client name, then reading sizes | Flat brand field, no pixel field |
| About | **Long-form magazine.** Meant to be read. | Narrow measure with margin notes and full-width photographs | Slow: text, picture, pull line | Largest body size, drop-in pull quotes, restrained headings | Quiet paper grain; one pointer-reactive moment at the toolkit |
| Contact | **A tool, form first.** | Two panes: the form, and a live preview of the message it composes | Everything on one screen | Mono for the output pane, body for the form | Terminal-like scanline, still |

### Home sections that prove programming

Each has to run real code in the page. Nothing invented, no fake metrics.

1. **Live source:** a section of the page beside its real component source; editing a token changes it.
2. **Platform bench:** pick Salla, Zid, Shopify or WordPress and see what is custom there, with a short real snippet and a shipped store.
3. **Terminal:** the one from the 404 page (`system/Terminal.tsx`), with `ls work`, `open <project>`.
4. **Responsive rig:** drag a handle to resize a real project preview from phone to desktop.

### The numbers

- Say **2,000+ sites built across platforms**, and call the 37 **a selection**. This is your figure; it replaces `40+` in `Stats.tsx` and the counters on Work.

### Skills and platforms

Real marks for Salla, Zid, Shopify, WordPress, WooCommerce, EasyOrder, Rekaz, React, Next.js, TypeScript, Tailwind, GSAP, Git, Figma. Take each from its owner's brand kit or an open icon set, check the usage terms, one monochrome treatment with brand colour on hover. Any mark that cannot be sourced cleanly stays as text; none gets redrawn by hand.

## 5. Photos

### Why they look bad

Measured on the running site (served width against width on screen):

| Cause | Evidence | Fix |
|---|---|---|
| Sources are WhatsApp copies | Studio shots are 1706×2560 at about 200KB, already heavily compressed | **Send the original camera files.** Nothing else recovers this. |
| Compressed again, twice | WebP q82 in `public/images/me/`, then Next at q75 (Next 16 serves only declared `images.qualities`, default `[75]`) | Export once at q92; declare `qualities: [75, 90]` and serve 90 (done) |
| Grading filter | `grayscale(1) sepia(.18) hue-rotate(38deg) contrast(1.08)` in `styles/base.css` crushes the dark shirt into the curtain; a vignette and bottom fade add to it | Remove; grade the files, in colour |
| Pixel-tile reveal and 1.18 zoom | The reveal catches mid-state as black squares over the photo, and enlarges it past its served width | Remove from photographs (`media/Portrait.tsx`) |
| Bad framing | Full-body shots in a narrow column leave the face about 80px wide | Crop to waist or thigh |
| `sizes` | Slightly under: the image is drawn at 110% of its frame. At 2× the shortfall is only about 3% | Declare the drawn width; minor next to the above |

### Which photo goes where

| Spot | Original in `raw/` | Why |
|---|---|---|
| Home hero | `9.05.22 PM (1)` | Open pose, hands in pockets, best smile |
| About main | `9.05.22 PM (2)` | Calmer, suits long text |
| About: the talk | `9.05.20 PM` | Shows the Vibe Coding screen with your name. Keep the background. |
| Contact | `9.02.47 PM (1)` | Different setting and clothes. 960px: display small. |

Not used: `9.02.47 PM (2)` (darker duplicate), `9.08.51 PM` (noisy night shot), both certificate photos (small, another person in frame).

**Top Achiever graphic (`9.05.21 PM`):** use it on About as an Awards line in text, "Top Achiever, Moharb Corporation", with the graphic as a small thumbnail that opens full size. Not as a portrait: it has baked-in type and the company's branding. Needs from you: the year or month, and that Moharb is fine with it. The photograph inside it is the best portrait in the set; ask them for the original.

## 6. Background scenes

| Page, section | Scene | Reacts to pointer |
|---|---|---|
| Home, hero | Pixel field + code glyphs (the one you like) | **Yes** |
| Home, live source | Faint editor gutter with line numbers; the current line follows scroll | No |
| Home, platform bench | Dot matrix that rearranges per platform | On selection, not on pointer |
| Home, terminal | Slow vertical code rain, very dim | No |
| Home, responsive rig | Measurement rulers that track the drag handle | **Yes**, while dragging |
| Work, index | Static ruled grid | No |
| Project | Flat brand colour | No |
| About, story | Paper grain, still | No |
| About, toolkit | Connection graph between tools | **Yes** |
| Contact | Still scanlines; a pulse travels when the message is composed | No |
| Footer | A single row of the pixel field | **Yes** |

Touch screens get the resting state of each scene; reduced motion gets one still frame.

## 7. Header and footer

- **Header:** drop the pill. A full-width editor-style bar: logo, the four pages as file tabs (the open one is marked), current path, one action. On phones, a bottom bar in thumb reach that opens a command palette.
- **Footer:** a `git log` of the way out: contact lines you can copy, social marks, Cairo time, a one-row pixel field. The big closing statement stays on Home only.

## 8. Picks pending (`/lab`)

Cursor, page transition and photo treatment, three live candidates each, at `/lab` on the dev server only.

- **Cursor:** A Caret recommended. It is the logo's own language and stays legible; B is striking but noisy on a client-facing portfolio; C is the most common.
- **Transition:** C Layer lift recommended. It matches the layering you referenced and carries a project card into its page. A is the most "developer" but a build log wears thin on the tenth view.
- **Photos:** A Natural colour recommended. It is the only one that works on all four photos. B looks strong on the studio shots but loses the talk screen and softens hair; C adds a window frame that competes with the face.

After the picks: build the chosen ones into the site, delete `src/app/lab`, `src/components/lab`, `public/lab` and the `inLab` check in `Cursor.tsx`.
