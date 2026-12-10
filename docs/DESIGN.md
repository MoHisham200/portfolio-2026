# Design system

This file records each decision and the reason for it. The permanent rules are in [CLAUDE.md](../CLAUDE.md). Token values are in `src/styles/tokens.css` and `src/styles/theme.css`.

## 1. Direction

A dark, calm, code-flavoured studio site for one developer. The work (Work page) leads. Everything else is quiet framing around it.

- **Mode:** a portfolio is an *Experience* surface. The interface recedes and the projects lead. Home, About and Contact are close to *Persuade*: one clear action per screen.
- **Character:** an editor at night. That means a near-black ground, a warm white for text, and one lime signal colour used the way a code editor uses its cursor and selection colours. It is used sparingly, where something is live or chosen.
- **Avoided on purpose:** purple or blue gradients, glowing blobs, gradient text, eyebrow labels above headings, numbered sections, and card grids as page structure.

## 2. Colour

| Token | Value | Use | Contrast on `--bg` |
|---|---|---|---|
| `--bg` | `#0B0C0B` | Page ground. Same as the favicon tile. | — |
| `--surface-1` | `#121413` | Footer, menus, transition curtain | — |
| `--surface-2` | `#191C1A` | Cards, inputs, ghost-button hover | — |
| `--surface-3` | `#212522` | Pressed/hover surfaces, scrollbar thumb | — |
| `--text` | `#F2F4F0` | Body and headings (the logo's white) | 17.7:1 |
| `--text-muted` | `#A6ABA3` | Secondary copy, inactive nav | 8.4:1 |
| `--text-subtle` | `#80857E` | Meta labels, copyright | 5.2:1 |
| `--line` / `--line-strong` | white at 8% / 16% | Dividers, outlines | — |
| `--accent` | `#B9F26B` | The logo's lime: primary button, active state, cursor, focus ring | 14.9:1 |
| `--accent-ink` | `#0B0C0B` | Text on lime | 14.9:1 |
| `--accent-soft` | lime at 12% | Selected chips, hover washes | — |
| `--danger` | `#F2B36B` | Form errors only (field ring, error text, terminal errors) | 10.6:1 |

Why:

- **Near-black, not `#000`.** Pure black next to white text vibrates and looks harsh on OLED screens. A green-leaning off-black (`#0B0C0B`) sits naturally next to the lime, and the brief asks for "calm, easy on the eyes".
- **Layered surfaces.** Depth comes from four steps of lightness, not from heavy shadows. Glass panels sit on top of these.
- **Warm white.** `#F2F4F0` is the logo's white. It is softer than `#FFF` for long reading, and still passes AAA.
- **Greys tinted green.** They are mixed toward the ground's hue, so they never look like flat default grey.
- **Contrast.** Every text colour passes WCAG AA (4.5:1) on every surface. Muted text passes AAA on all of them. Subtle text is used at 4.5:1 or better, and only on `--bg`/`--surface-1`, or as large text on `--surface-3`.
- **Accent budget.** The lime appears at most once or twice per screen: the primary action, the active nav dot, the cursor, focus rings, and the lit glyphs in the background. It is never used for large fills or body text.
- **Other colours.** Other accents are allowed only inside a project's own brand block on the Work page.
- **Errors are amber, not red.** Red is not part of the identity, so `--danger` is a warm amber. It is used only for validation and failure messages, never decoration.
- **Tailwind palette removed.** `theme.css` removes Tailwind's default colours (`--color-*: initial`), so only system colours can be used.

## 3. Typography

| Role | Face | Why |
|---|---|---|
| Display | **Bricolage Grotesque** (variable, `opsz` + `wdth`) | A grotesque with ink traps and real character at large sizes. It matches the logo's heavy geometric letters without being a geometric default. The optical-size axis tightens it into a dense, punchy headline voice at display size (`opsz 96`). |
| Body | **Schibsted Grotesk** | A sturdy editorial sans built for long reading on screens. It has more personality than Inter or DM Sans, but stays neutral next to a loud display face. |
| Code / data | **JetBrains Mono** | The typeface developers actually use in their editors. It is used only for real code-ish details: platform chips, the route path in the page transition, the local time, meta labels and the glyph field. It is never used as a costume for body text. |

All three are self-hosted through `next/font/google`. That means no request to Google at runtime and size-adjusted fallbacks, so there is no layout shift. The faces skipped on purpose are the defaults that read as "AI template": Inter, Poppins, Montserrat, Space Grotesk, Syne, DM Sans and Instrument Sans.

**Fluid scale.** Every step uses `clamp()` and grows linearly from 375px to 1440px wide.

| Step | Tailwind | Size range |
|---|---|---|
| `--step--1` | `text-xs` / `text-sm` | 13 → 14px |
| `--step-0` | `text-base` | 16 → 18px |
| `--step-1` | `text-lg` | 18 → 21px |
| `--step-2` | `text-xl` | 22 → 28px |
| `--step-3` | `text-2xl` | 28 → 40px |
| `--step-4` | `text-3xl` | 36 → 56px |
| `--step-5` | `text-4xl` | 44 → 80px |
| `--step-display` | `text-display` | 48 → 96px (capped at 6rem) |

Rules:

- **Headings:** `letter-spacing: -0.02em` (never tighter than -0.04em), `text-wrap: balance`, and line height of 0.95 to 1.15 on display sizes.
- **Body:** line height 1.6, measure about 56 to 70 characters, and `text-wrap: pretty`.

## 4. Space, radius, shadow, layers

- **Gutter:** `--gutter` runs from 20 to 40px. The content column is at most 1440px wide (`--container`). Every block sits on the same left and right edges.
- **Section rhythm:** `--section-y` runs from 80 to 144px. Spacing is tight inside a group and generous between groups.
- **Radius:**
  - `sm` 8px for chips and focus.
  - `md` 14px and `lg` 20px for cards and panels. The header bar uses 16px.
  - `xl` 28px for large media.
  - Full pills only for small controls (buttons, chips).
- **Shadows:** these always have a vertical offset plus a soft blur (`sm` / `md` / `lg`). A shadow is never a zero-offset coloured halo. Elevation is declared once: a glass panel gets its depth from the rim and blur, not from a border plus a big shadow.
- **Z-index scale:**

  | Layer | Value |
  |---|---|
  | Background | -1 |
  | Base | 1 |
  | Mobile menu | 40 |
  | Header | 50 |
  | Transition curtain | 80 |
  | Intro loader | 90 |
  | Cursor | 100 |

  The menu sits under the header bar on purpose, so the close button stays on top.

## 5. Motion

| Token | Value | Used for |
|---|---|---|
| `--dur-instant` | 120ms | Press feedback |
| `--dur-fast` | 200ms | Hover colour |
| `--dur-base` | 350ms | Small moves |
| `--dur-slow` | 650ms | Header hide/show, menu |
| `--dur-page` | 900ms | Route transition, reveals |
| `--ease-out` / GSAP `mh-out` | `cubic-bezier(.16,1,.3,1)` | Arrivals (expo out) |
| `--ease-out-soft` | `cubic-bezier(.25,1,.5,1)` | Hovers |
| `--ease-in-out` / GSAP `mh-in-out` | `cubic-bezier(.65,0,.35,1)` | Curtains, things crossing the screen |
| `--ease-in` | `cubic-bezier(.55,0,1,.45)` | Exits only |

Principles:

- **Arrivals ease out.** Movement starts fast and settles slowly, which feels calm and immediate.
- **Crossings ease in and out.** A curtain that crosses the whole screen needs both ends soft.
- **Matching curves.** GSAP registers the same curves (`CustomEase`), so CSS and JS motion feel like one system.
- **One authored moment per screen.** On a hero that is the headline's masked line reveal. Sections do not all fade in.
- **Deferred runtime.** GSAP and Lenis are not in the first-load bundle (`src/lib/motion.ts`; use `useMotion`, never import `@/lib/gsap` statically). They load after the first paint: at once when the intro plays, otherwise when idle after `load` or on the first interaction.
- **Never hide what is showing.** Because the runtime arrives late, an entrance runs only if the page is still covered (intro or curtain) or the element is still below the fold. Otherwise it stays as rendered.
- **Smooth scroll.** Desktop only. Lenis runs on `gsap.ticker`, synced with ScrollTrigger. After every route change the scroll is reset and triggers are refreshed. Triggers are also refreshed after `document.fonts.ready` and the window `load` event.
- **Back / forward.** Browser scroll restoration is manual. `TransitionProvider` remembers each path's last scroll position and restores it after the page is measured. A curtain navigation always starts at the top.
- **Only transform and opacity animate.** Never blur, filter, colour or layout properties. The one exception is the cursor ring's colour, which is a tiny element.
- **`will-change` is never permanent.** GSAP promotes layers while it animates and releases them after.
- **Scroll-scrubbed, not scroll-triggered fades.** Sections do not fade in one by one. Motion tied to scroll is scrubbed: the stack recede, the process track, the timeline rule, the footer words and the portrait drift.
- **Reduced motion:**
  - No Lenis, so scrolling is native.
  - No intro, no custom cursor and no magnetic pull.
  - Navigation is instant.
  - Text reveals are skipped and the text is shown.
  - The background is drawn once and stays static.
  - CSS transitions collapse to about 0ms.

  Nothing is ever left hidden.

## 6. Liquid glass

`.glass` (in `src/styles/base.css`) is built from three layers:

1. **Fill:** a translucent tinted fill (`--glass-bg`, 55%) with `backdrop-filter: blur(18px) saturate(1.6)`. The saturate boost makes what passes under the glass look denser and wetter, not just blurred.
2. **Rim (`::before`):** a 1px gradient border, bright at the top (white 22%) fading to a faint lime at the bottom. It reads as light bending through the edge of the glass, not as a flat outline.
3. **Specular (`::after`):** a soft radial highlight that follows the pointer (`--mx`/`--my`, set by `GlassPanel`). It only shows on hover and only for mouse users.

A fallback without `backdrop-filter` uses a denser fill (`--glass-bg-strong`). Glass is used only where something floats over moving content: the header bar, glass buttons, small pills, and the Service panels on Home. It is never decoration on static blocks.

**Live blur only on small chrome.** `backdrop-filter` over the animated field is re-rendered every frame, and its cost grows with the area it covers. Large panels use `.glass--flat` (`GlassPanel blur={false}`): the same rim, tint and specular, with no live blur. Measured on Home: live blur on the four Service panels alone cost 117 of 298 frames in the first scroll segment, against 22 without it. A smaller radius did not help (86). The field under a panel is sparse dots, so the visible difference is close to nothing. A layer that is receding in a stack (`[data-receding]`) also drops its blur.

## 7. Interactive background

`FieldBackground` is a 2D canvas: a grid of small square pixels, like a code editor's whitespace dots.

- **Near the cursor:** pixels within about 150px bend away from it and turn into lime code glyphs (`{ } < > / ; = …`). The light trails off softly because each point eases its own light value.
- **When the cursor rests (after 2.5s) and on touch screens:** a dim light drifts slowly across the field, so the page never feels dead.
- **On scroll:** the field drifts upward at 0.15× scroll speed, which adds depth. Scroll speed sends a soft sine wave through it.
- **Vignette:** a radial vignette in `--bg` keeps the edges and the reading column quiet.
- **Performance:**
  - One pass per frame, about 1,500 points at 1440×900.
  - Calm dots are batched into a single path, so only the lit ones are drawn one by one.
  - Device pixel ratio is capped at 1.5.
  - Set up on idle and faded in, so it never competes with the first paint.
  - Paused while the tab is hidden.
- **Mobile and low-end:** wider grid (40px on touch, 34px on a low-end mouse device), smaller light radius on touch, no glyphs, and a 30fps cap.
- **Reduced motion:** one static frame with a fixed soft light. No animation loop and no motion listeners.

Why not blobs or shaders: the brief bans generic glowing blobs. A field of code glyphs comes from the owner's own world (he writes code), so it earns its place as a texture.

## 8. Primitives (`src/components/ui`)

| Component | Notes |
|---|---|
| `Container` | 1440px max width with fluid gutters. Polymorphic `as`. |
| `Section` | Vertical rhythm (`--section-y`), optional full screen height, contained by default. Sections will carry solid grounds so later ones can layer over earlier ones on scroll. |
| `Button` | `primary` (lime fill, one per screen), `ghost` (1px inset outline) and `glass` (liquid glass). Sizes `sm`/`md`/`lg`, at least 40 to 56px tall. On hover the colour steps and the optional arrow moves forward. On press it scales to 0.97. Internal links go through the page transition, `http` links open in a new tab, and `mailto:` stays as it is. |
| `GlassPanel` | Liquid-glass surface with a pointer-following specular. `strong` gives a denser fill; `blur={false}` drops the live blur for large panels (see section 6). |
| `Tag` | Mono chip, neutral or accent (accent marks the one selected chip). |
| `Magnetic` | Pulls its child toward the pointer (`strength` 0 to 1). Fine pointers only, off under reduced motion. |
| `SplitReveal` | GSAP SplitText masked reveal by line or word. Re-splits on resize and font load. Waits for the intro and transition (`onPageReady`). Triggered on load or on scroll. Includes a failsafe so text is never left hidden. |

## 9. Layout chrome

- **Header:**
  - A glass bar inside the container, with the animated logo, Home/Work/About/Contact and a "Let's talk" button.
  - The active page shows a lime square dot (the same pixel as the background field) and white text.
  - Hovering a link previews its path (`~/work`) in a small mono tag under the bar, after a 150ms delay. It shows at once on keyboard focus.
  - The bar slides away when you scroll down and comes back on any scroll up, near the top, on keyboard focus, and while the menu is open.
- **Mobile menu:**
  - Full screen, opened with a top-down curtain wipe. Large display links rise in a stagger.
  - Email, socials and the Cairo clock follow underneath.
  - Closes on Esc, on a link, or on resize to desktop.
  - Uses `inert` and `aria-hidden` when closed, `aria-expanded` on the button, and locks scroll.
  - While open, Tab loops through the menu button and the menu only, and `main` and the footer are inert. On close, focus returns to the menu button.
- **Footer:**
  - The site's single closing call to action: a statement whose words light from dim (0.4, still 3:1) to full as you scroll in, with Start a project and WhatsApp. Home no longer has its own closing section, because two calls to action back to back read as one too many. The statement is hidden on /contact, where the page itself is the action.
  - Then email, links (WhatsApp, LinkedIn, GitHub, Facebook, Instagram), live Cairo time, back to top and copyright.
  - Text links use a drawn arrow. There are no brand-icon look-alikes.
- **Page transition:**
  - A `--surface-1` curtain rises from the bottom (`mh-in-out`, 0.7s) while the page drifts up and dims.
  - The destination path is printed in mono (`~/work`).
  - The route changes under the curtain, then the curtain lifts off the top as the new page settles up into place.
  - Back/forward and reduced motion skip the curtain.
- **Intro loader:**
  - Plays on the first visit in a browser session: the logo draws itself, a lime line fills, and the panel lifts away.
  - It is in the server HTML, so the page never flashes underneath it.
  - An inline head script skips it on repeat visits, under reduced motion and on lite devices (`html[data-lite]`: coarse pointer, under 768px, Save-Data or a 2G/3G connection). Lite devices also get no Lenis.
  - A CSS failsafe hides it after 4s if JavaScript never runs.
- **Cursor:**
  - A lime ring trails a dot.
  - Over links and buttons the ring opens up with a soft lime wash. Over text fields it gives way to the native caret.
  - Mouse and trackpad only.
- **Links:** text links use `.link-draw`, a 1px underline that grows from the left on hover and focus. Buttons press to 0.97, cards lift 2 to 4px, and work rows press to 0.995. Primary CTAs are magnetic.
- **Browser surfaces:** themed from the palette. That covers text selection (lime on ink), the focus ring (lime, 3px offset), the caret, the scrollbar, the underline offset and the skip link.

## 10. Scroll layering (`Stack`)

`src/components/motion/Stack.tsx`. A page is a set of sheets, not one long strip.

- **Structure:** `<Stack>` holds one `<StackUnder>`, then one or more sections inside `<StackOver>`.
- **Under-layer:** `position: sticky`. When it is taller than the screen, its `top` is set to `100svh - height`, so it sticks by its bottom edge. A ResizeObserver keeps that value in sync.
- **While it is covered:** the under-layer scales to 0.94 and fades to 0.15, scrubbed from the moment the next sheet's top enters the viewport until it reaches the top.
- **Over-layer:** an opaque ground (`surface-1` or `bg`), a rounded top edge (20 to 40px) and a soft shadow cast upward.
- **Why sticky and not a GSAP pin:** sticky is native. It stays smooth under Lenis, needs no pin-spacer, and survives the page transition's transform on `<main>`. GSAP only scrubs the recede.
- **Reduced motion:** the layering stays (it is just scrolling), but nothing scales or fades.
- **Process (Home):** desktop with motion is its own sticky track. The section's height becomes `100vh + track overflow`, and the steps translate on x with a lime progress rule. On mobile and under reduced motion, the steps are sticky cards that stack with a 1.25rem offset.

## 11. Portraits (`Portrait`)

`src/components/media/Portrait.tsx`. Every photo of Mohamed goes through it.

- **Grade:** the source photos sit on saturated red, which is not part of the identity. One static filter, `grayscale(1) sepia(.18) hue-rotate(38deg) contrast(1.08) brightness(1.02)`, gives monochrome with a faint lime cast. Then a bottom gradient and a vignette into `--bg`. There is no blend-mode layer: `soft-light` over a scaling image cost frames.
- **Reveal:** a grid of `--bg` squares (6 columns; rows follow the aspect ratio) clears in a random order. These are the same square pixels as the background field. At the same time the photo settles from 1.18 scale. Hero portraits wait for `onPageReady()`; others play at 80% viewport.
- **Drift:** the photo moves ±4% inside a fixed frame, scrubbed. The frame itself never moves.
- **Images:** static imports, so Next knows the size and generates a blur placeholder. `sizes` matches the real column width. Only a page's hero portrait is `loading="eager"` with `fetchPriority="high"`.
- **Safety:** the tiles exist only with JavaScript (`html[data-js]`) and hide themselves after 3.5s. Under reduced motion they are never shown.

## 12. Forms

- **Fields:** `.field` uses a `surface-2` fill with a 1px line. On focus it gets a lime ring with a 4px `accent-soft` halo. An invalid field gets a `--danger` ring. Selects use the same box with a drawn chevron, and a select still on its placeholder option shows in `--text-subtle`.
- **Labels:** always visible above the field. Optional fields say so in mono on the right.
- **Validation:** on blur, then live once a field has been touched, and on submit. Each error sits under its own field and says how to fix it. On submit, focus moves to the first invalid field.
- **Contact delivery:** there is no backend. A valid form hands a composed message to the visitor's email app (mailto) or to WhatsApp (wa.me). The status line says what should have opened and what to do if it did not. It never claims the message was sent.
- **Fields on Contact:** name, email, project type, project size (Small: landing page / Medium: store or website / Large: platform or custom system) and message. There is no budget or currency.

## 13. Performance rules

- **First paint first:**
  - The motion runtime is a lazy chunk (see Motion). The mobile menu is a lazy component.
  - The background canvas context is created after `load`, when idle (`onSettled`): creating it earlier stalled the first paint on the GPU process.
- **Known ceiling:** simulated mobile Lighthouse Performance sits below 90. With JavaScript blocked the same pages score 91 to 97, so the gap is mostly the React/Next runtime, plus about 0.8s of simulated LCP from the three web fonts.
- **Background budget:**
  - The canvas is capped at 1.5× device pixel ratio.
  - Touch screens and low-end devices (4 or fewer cores, or 4GB or less of memory) get a wider grid, no glyphs and 30fps.
- **Fonts:**
  - Bricolage ships only the `opsz` axis.
  - Mono is preloaded too: a late swap shifted chips and the 404 terminal.
  - All fonts are self-hosted with `display: swap` and size-adjusted fallbacks.
- **Measure, don't guess:** scroll smoothness is measured as frames over 33ms while wheel-scrolling a production build in throttled headless Chrome. Lighthouse runs three times and the median is reported. The machine is shared, so single runs are noisy.

## 14. System pages

- **404 and error pages:** these share `SystemPage`, which puts a plain statement and two actions beside a working terminal.
- **The terminal:** it prints what happened (`cd: no such page: /path`) and understands `ls`, `cd`/`open <page>` (Tab completes), `whoami`, `contact`, `help`, `clear`, and history with ↑↓.
- **Nothing needs typing:** page names in its output are buttons.
- **Accessibility:** the log is a polite live region.
- **Loading UI:** there is none, because every route is prerendered and the curtain covers navigation.
- **Scroll progress line:** left out on purpose. It would be a third lime element on most screens, against the accent budget. The long sections already show their own progress.

## 15. Checks

These were run at 375, 768 and 1440 on a production build:

- No console errors.
- Layout shift (CLS) is 0.
- No horizontal overflow.
- The header hides on scroll.
- Route transitions and the mobile menu navigation work.
- The same pass was repeated with `prefers-reduced-motion: reduce`.

## 16. Work (`/work`, `/work/[slug]`)

- **Data:** `src/lib/work.ts` is the only reader of `data/` for the UI (server side). Cards get the slim `CardData` from `src/lib/work-card.ts`. Order and Home picks are `ORDER` and `FEATURED`.
- **Filters:** only platforms with at least one project. WooCommerce is its own tab inside WordPress. The tab is mirrored in `?platform=`.
- **Filter motion:** GSAP Flip with `absolute: false, scale: true`, so only transforms change and CLS stays 0.
- **Cards:** the project's colours appear only as a wash and a rim (`--brand`, `--brand-2`); the site accent stays lime. The accent is the first chromatic brand colour, not the most saturated one. Hover: parallax, the full page scrolls, a "View" label follows the pointer. No tilt. Touch shows everything without hover.
- **Detail pages:** static for every project, each with its own OG image. The device stage is scrubbed by scroll; under reduced motion the frames scroll by hand. `instant = false` because instant-navigation validation rejects reading URL params there.
- **Home:** six featured projects in the same card system, in a 7/5, 5/7, 6/6 rhythm.
- **Arabic names:** Readex Pro, Arabic subset, not preloaded, `lang="ar" dir="rtl"` on the span only.

## Open items

- **Site URL:** set `NEXT_PUBLIC_SITE_URL` (see `.env.example`), for example on Vercel. Canonical links, OG and Twitter images, `sitemap.xml`, `robots.txt` and the JSON-LD all use it. Until it is set they point at `http://localhost:3000`.
