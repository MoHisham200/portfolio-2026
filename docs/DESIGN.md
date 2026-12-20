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
| `--surface-1` | `#121413` | Footer, command palette, covering sheets | — |
| `--surface-2` | `#191C1A` | Cards, inputs, ghost-button hover | — |
| `--surface-3` | `#212522` | Pressed/hover surfaces, scrollbar thumb | — |
| `--text` | `#F2F4F0` | Body and headings (the logo's white) | 17.7:1 |
| `--text-muted` | `#A6ABA3` | Secondary copy, inactive nav | 8.4:1 |
| `--text-subtle` | `#80857E` | Meta labels, copyright | 5.2:1 |
| `--line` / `--line-strong` | white at 8% / 16% | Dividers, outlines | — |
| `--field-line` | white at 38% | Form field edges (3:1 as a control boundary) | — |
| `--accent` | `#8FC35E` | The logo's lime, deepened: primary button, active state, cursor, focus ring | 9.4:1 |
| `--accent-ink` | `#0B0C0B` | Text on lime | 9.4:1 |
| `--accent-soft` | lime at 11% | Selected chips, hover washes | — |
| `--accent-glow` | lime at 38% | Soft halo: large display text (`text-shadow`) and still gradient layers only | — |
| `--danger` | `#F2B36B` | Form errors only (field ring, error text, terminal errors) | 10.6:1 |

Why:

- **Near-black, not `#000`.** Pure black next to white text vibrates and looks harsh on OLED screens. A green-leaning off-black (`#0B0C0B`) sits naturally next to the lime, and the brief asks for "calm, easy on the eyes".
- **Layered surfaces.** Depth comes from four steps of lightness, not from heavy shadows. Glass panels sit on top of these.
- **Warm white.** `#F2F4F0` is the logo's white. It is softer than `#FFF` for long reading, and still passes AAA.
- **Greys tinted green.** They are mixed toward the ground's hue, so they never look like flat default grey.
- **Contrast.** Every text colour passes WCAG AA (4.5:1) on every surface. Muted text passes AAA on all of them. Subtle text is used at 4.5:1 or better, and only on `--bg`/`--surface-1`, or as large text on `--surface-3`.
- **Accent budget.** The lime appears at most once or twice per screen: the primary action, the active nav rule, the cursor, focus rings, and the lit glyphs in the background. It is never used for large fills or body text.
- **Other colours.** Other accents are allowed only inside a project's own brand block on the Work page.
- **Errors are amber, not red.** Red is not part of the identity, so `--danger` is a warm amber. It is used only for validation and failure messages, never decoration.
- **Tailwind palette removed.** `theme.css` removes Tailwind's default colours (`--color-*: initial`), so only system colours can be used.

## 3. Typography

| Role | Face | Why |
|---|---|---|
| Display | **Bricolage Grotesque** (variable, `opsz` + `wdth`) | A grotesque with ink traps and real character at large sizes. It matches the logo's heavy geometric letters without being a geometric default. The optical-size axis tightens it into a dense, punchy headline voice at display size (`opsz 96`). |
| Body | **Schibsted Grotesk** | A sturdy editorial sans built for long reading on screens. It has more personality than Inter or DM Sans, but stays neutral next to a loud display face. |
| Code / data | **JetBrains Mono** | The typeface developers actually use in their editors. It is used only for real code-ish details: platform chips, the header breadcrumb, the cursor labels, the local time, meta labels and the background scenes. It is never used as a costume for body text. |

All three are self-hosted with `@fontsource-variable` packages (`src/styles/fonts.css`, Latin files preloaded in `src/app/root.tsx`). That means no request to Google at runtime, and each has a size-adjusted local fallback (the metrics next/font used to generate), so the swap barely moves the layout. The faces skipped on purpose are the defaults that read as "AI template": Inter, Poppins, Montserrat, Space Grotesk, Syne, DM Sans and Instrument Sans.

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
  - `md` 14px and `lg` 20px for cards and panels. The compact header pill is fully round.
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
| `--dur-page` | 900ms | Reveals |
| `--ease-out` / GSAP `mh-out` | `cubic-bezier(.16,1,.3,1)` | Arrivals (expo out) |
| `--ease-out-soft` | `cubic-bezier(.25,1,.5,1)` | Hovers |
| `--ease-in-out` / GSAP `mh-in-out` | `cubic-bezier(.65,0,.35,1)` | Pages and sheets crossing the screen |

Principles:

- **Arrivals ease out.** Movement starts fast and settles slowly, which feels calm and immediate.
- **Crossings ease in and out.** A sheet that crosses the whole screen needs both ends soft.
- **Matching curves.** GSAP registers the same curves (`CustomEase`), so CSS and JS motion feel like one system.
- **One authored moment per screen.** On a hero that is the headline's masked line reveal. Sections do not all fade in.
- **Deferred runtime.** GSAP and Lenis are not in the first-load bundle (`src/lib/motion.ts`; use `useMotion`, never import `@/lib/gsap` statically). They load after the first paint: at once when the intro plays, otherwise when idle after `load` or on the first interaction.
- **Never hide what is showing.** Because the runtime arrives late, an entrance runs only if the page is still covered (intro or page transition) or the element is still below the fold. Otherwise it stays as rendered.
- **Performance rules.** No scroll listener reads layout; moving strips are Web Animations transforms (`lib/ribbon.ts`), script only changes their speed; no full-screen grain at rest; page changes start within 100ms; transitions animate transform and opacity only.
- **Smooth scroll.** Desktop only. Lenis (`duration: 1.15`, skipping dialogs and `[data-lenis-prevent]`) runs on `gsap.ticker`, synced with ScrollTrigger. After every route change the scroll is reset and triggers are refreshed. Triggers are also refreshed after `document.fonts.ready` and the window `load` event.
- **Back / forward.** Browser scroll restoration is manual; back and forward go through the letterbox and open at the top, like any link.
- **Only transform and opacity animate.** Never blur, filter, colour or layout properties. The exceptions are small elements and one-off reveals: button wipes and photo sheets (`clip-path`), the brand-icon glow (`filter`), colour and shadow on hover and focus, the services accordion (`grid-template-rows`, so the page below follows it), the drawn link underline (`background-size`) and the service figure's line (`stroke-dashoffset`). The header does not animate its size: it snaps and drops in.
- **Durations:** feedback 120 to 200ms, small moves 350ms. Longer is kept for things that are watched, not waited on: the magnetic follow (500ms), image zoom (600ms), the hero odometer (1.5s), route transitions (about 1.2s) and the work-card page scroll. Keyboard tools (the palette) do not animate.
- **`will-change` is never permanent.** GSAP promotes layers while it animates and releases them after.
- **Scroll-scrubbed, not scroll-triggered fades.** Sections do not fade in one by one. Motion tied to scroll is scrubbed: the stack recede, the Home work rail and the process, the timeline rule, the footer wordmark, the blueprint lines and the wave scene.
- **Reduced motion:**
  - No Lenis, so scrolling is native.
  - Reduced, never removed: the short intro on a first visit (the frame shown still, then the panel fades) and a short crossfade between pages (`fade`, 0.18s out / 0.26s in).
  - Marquee bands stand still; the header changes shape without the morph.
  - No custom cursor, no magnetic pull, tilt, zoom or scramble.
  - Text reveals are skipped and the text is shown.
  - Each background scene is drawn once and stays still.
  - CSS transitions collapse to about 0ms.

  Nothing is ever left hidden.

## 6. Liquid glass

One surface is glass: the header (`Header.tsx`, `styles/header.css`). It is a full-width layer whose parts are clipped to the header's current shape by CSS variables (`--gt --gr --gb --gl` insets, `--grad` radius, `--go` opacity) that one GSAP tween writes, so a change of shape moves no layout.

- **Body:** `--glass-tint` with a faint top shine, `backdrop-filter: blur(14px) saturate(1.7)`.
- **Refracting edge (Chromium only):** `backdrop-filter: url(#mh-refract) blur(10px) saturate(1.7)`. The SVG filter displaces the backdrop with a map drawn on a canvas for the pill's resting shape: neutral inside, red and green pushing inward along a 14px band at the rim. Other engines get the plain blur.
- **Rim:** an SVG rect moved by the same tween, a 1px stroke lit at the top (`--glass-rim-top` to `--glass-border`).
- **Specular:** a radial highlight that follows the pointer (`--sx`, `--sy`), resting dim at the top left.
- **Progress:** a 1.5px lime line along the bottom of the shape, filled to the page scrolled.
- **No `mix-blend-mode`, opacity or transform on the glass or its ancestors.** In Chromium a blending sibling or a translucent ancestor cuts the backdrop off and the blur silently disappears (found and fixed in V2-03).

Glass is used only where something floats over moving content. The mobile menu is the same glass as a full-screen sheet; it exists only while open. Cards with `data-tilt` borrow the specular (`--glass-shine`) on hover. Scrolling with the pill over the page measured 130 to 141fps on a 144Hz screen (95th percentile frame 7 to 14ms).

## 7. Background scenes

One engine (`SceneEngine.tsx`), five painters (`scenes.ts`). A section asks for a scene with `data-scene`; `data-pointer` lets it react to the mouse.

| Scene | Where | Motion |
|---|---|---|
| `field` | System pages, Contact | Pixels that turn into code near a light |
| `wave` | Home proof strip | Rows of dots carrying a wave that moves only with scroll |
| `blueprint` | About opening and closing | Construction lines that draw themselves as the section scrolls in, then stay |
| `rain` | Work custom code | A few slow columns of glyphs, quieter in the middle |
| `grid-calm` | Platforms, About toolkit | A still dot grid |

The footer's closing call has its own ground in CSS: a still film grain (`--grain`) over a slow lime glow.

- **Only the Home hero reacts to the pointer.** Every other section is calm, and reading sections (Work index, portfolios, the process, About story and experience, the Contact head) have no scene at all.
- **Why a canvas per section, not one fixed canvas:** the layers that slide over each other are opaque, so a single canvas behind the page would be hidden by them. Each section that is on screen gets a screen-sized sticky canvas; sections off screen have none.
- **Cross-fade:** the section covering most of the screen is at full strength, the others at 0.4, with soft top and bottom edges.
- **Budget:** one rAF loop (`onFrame` in `src/lib/ticker.ts`, on `gsap.ticker`), one canvas animating at a time. Still and scroll-only scenes redraw only when something changes. Covered stack layers are skipped. Device pixel ratio capped at 1.5. Touch and low-end devices get wider grids, no glyphs in the field and 30fps. Started on idle.
- **Reduced motion:** one still frame per section (the blueprint drawn complete).

Why not blobs or shaders: the brief bans generic glowing blobs, and 2D canvas stays within the CPU cost of the old background. Code glyphs come from the owner's own world.

## 8. Primitives (`src/components/ui`)

| Component | Notes |
|---|---|
| `Container` | 1440px max width with fluid gutters. Polymorphic `as`. |
| `Button` | `primary` (lime fill, one per screen) and `ghost` (1px inset outline). Sizes `sm`/`md`/`lg`, at least 40 to 56px tall. Hover is defined in Hover. Internal links go through the page transition, `http` links open in a new tab, and `mailto:` stays as it is. |
| `CopyEmail` / `Toaster` | One way to copy the address, with a short confirmation toast (`src/lib/toast.ts`). |
| `Marquee` / `Bands` | A band of names that moves by itself (two identical groups, the track slides one group's width and wraps). Scroll speeds it up and turns it with the scroll direction; hover holds it; a stop switch appears on keyboard focus (WCAG 2.2.2); paused off screen; still under reduced motion; read once by screen readers. `PlatformBand` (Home, after the hero) and `ServiceBand` (footer), copy from the site's own service names. |
| `SplitReveal` | GSAP SplitText masked reveal by line or word. Re-splits on resize and font load. Waits for the intro and transition (`onPageReady`). Triggered on load or on scroll. Includes a failsafe so text is never left hidden. |

## 9. Layout chrome

### Header

One piece of liquid glass that changes shape (`html .site-header[data-state]`):

- **`hero`:** over the first screen (until 60% of the viewport, at most 560px, with 40px of hysteresis). Wide and nearly invisible: no glass, a fade of the page ground behind it. Logo and the mono breadcrumb (`~/work/talapearll`), the pages, search with its shortcut, "Start a project".
- **`pill`:** past the hero, the same content in a centred pill of glass, 56px tall, up to 58rem wide. One continuous morph: the content groups (`[data-flip]`) move with GSAP Flip from where they were while the glass clip tweens to the new shape (0.6s, `mh-in-out`). Never a swap.
- **`tab`:** a fast scroll down (over 2px/ms) tucks the pill up into a small tab with the mark and the current section's heading. Any scroll up, or keyboard focus inside it, brings the pill back.
- **Active page:** a lime blob behind the current link, clipped to the link, with the labels drawn again on it in ink. It follows the pointer (and keyboard focus) to other links and returns on leave; the leading edge moves first and the trailing edge catches up, so it stretches on the way. Clip-path only, no layout.
- **Hover:** the label resolves out of code characters once (`data-scramble`), on the label and its ink copy together.
- **Right side:** the ⌘K / Ctrl K palette trigger and a magnetic "Start a project". Availability is not in the bar: it is in the palette and on Contact.
- **Mobile:** logo, search and the burger; the pill opens into a full-screen glass sheet with large staggered links and their paths, "Start a project", "Find a project", social marks, email and "Egypt, working remote". The burger folds into a cross. Focus is trapped, `main` and the footer are inert, Esc closes and focus returns to the button.
- **Reduced motion:** the shape changes at once; the blob jumps.

### Command palette

Ctrl+K / ⌘K, the header search button, or "Find a project" on phones. A modal `<dialog>` with a combobox over a list: pages, "Available for new projects" (to Contact), copy email, open WhatsApp, and every project by name or platform. Arrows move, Enter opens, Esc closes, Tab stays inside. It has no open animation because it is a keyboard tool.

### Footer

- **Closing call (`FooterCta`):** "Let's build your next store" with Start a project, WhatsApp and the email. Under the pointer a lime light with a thin electric rim moves across the letters (two masked copies of the same text, so nothing reflows). Its ground is the grain and slow lime glow. Hidden on /about and /contact, which end on their own action.
- **Band:** the services, moving (`ServiceBand`).
- **Columns:** Pages; Work by platform (brand marks and names, each opens Work filtered to it, no numbers); Contact (copy email with a toast, WhatsApp, social icon buttons that take their brand colour on hover).
- **Wordmark:** "Mohamed Hisham" as wide as the page, cut into fine horizontal slats; under the pointer the letters close up solid with a lime edge. Its letters rise one by one, scrubbed to the scroll. Touch: slats only.
- **Last line:** © year, "Built with React · Vite · GSAP · Lenis" (wording chosen by Mohamed: a recorded waiver of Hallmark gate 63), and back to top with a ring that fills as the page is read.
- **Left out on purpose:** no clock, no time zone, no reply-time line.

### Page transitions
`TransitionProvider.tsx` drives the router; `select.ts` is the one place that picks a transition from the two routes; `letterbox.ts` and `effects.ts` play them (`styles/transitions.css`). Web Animations on transform, opacity and clip-path only; no View Transitions API. One runs at a time: a new navigation ends a running effect instantly (the letterbox takes new requests under the same cover).

| Kind | When | What happens |
|---|---|---|
| letterbox | The default | Two `--surface-1` bars with a lime hairline and soft glow close from top and bottom; the destination is typed on the seam as a command (`cd /work`, mono 11px, lime at 70%) over a faint dot grid (4%). The old page steps back (-14px, 0.5; a pinned hero only fades); the new one is built behind the bars and settles as they open |
| expand / shrink | Work card to its project, and back | The card's desktop screenshot flies to the project's desktop frame (620ms) while Work steps back to 40%. Back: scroll position is restored first, then the frame flies into its card |
| deploy | Project to project | The old page gives way (8vw, to 0.4) as the next slides in from the right behind a lime line (560ms); previous is mirrored. Arrow keys too |
| chapter | Platform rail on Work (`work/chapter-swap.ts`) | The chapter's projects and name fold up and out, the page jumps, the chosen name comes up and its projects step in (about 520ms) |
| fade | Reduced motion | Instant change with a short fade (150ms; 200ms between Work and project pages, and for chapters) |
| anchor | Same page | Lenis scroll, then a short lime wash where you land |

- **Timing:** `src/lib/motion-tokens.ts` is the one place (cover 470ms, hold 170ms, reveal 560ms; easings `cover`, `inOut`, `out`), also published as `--t-*` / `--e-*`.
- **Never stuck, never restarted:** a request during the cover is built under the same cover; during the reveal the bars reverse from where they are; timers back up every wait.
- **Scroll:** every new page opens at the top (back and forward too), Lenis stopped during the cover, ScrollTrigger refreshed before the reveal.
- **Every link goes through it:** header, footer, palette, mobile menu, cards and buttons, the assistant, the arrow keys, and back / forward (a router blocker holds them until the bars have met).
- **Focus:** after a transition, focus moves to `main` (or to the anchor named by the link).
- **Failsafe:** a route that takes over 3s to commit is shown without waiting further.

### Preloader (`IntroLoader`)

Chosen by an inline head script (`html[data-intro]`), and in the server HTML so the page never flashes underneath it:

- `play`: the first visit in a browser session (any device without Save-Data / 2G). About 1.8s: the `<MH/>` mark draws itself (at 1.5x), a mono boot log types three lines, a counter runs 000 to 100; then the frame fades and seven slats lift from the centre outward, handing over to the hero entrance (released at 1.3s). Any click or key skips straight to the split.
- `short`: a first visit with reduced motion (or Save-Data / 2G). The frame shown still, then the panel fades (CSS only).
- `skip`: every later visit in the session. No loader.

Lite (`html[data-lite]`) still means a coarse pointer, a viewport under 768px, Save-Data or a 2G connection: no Lenis, motion code loaded late. Completion is flagged with `html[data-intro-done]`. A CSS failsafe hides the loader after 4s if JavaScript never runs.

### Cursor

A lime caret, the logo's own language. It blinks at rest and stretches with speed, wraps `[ ]` around small targets, turns into an I-beam over prose and prints a mono label from `data-cursor` (`view case`, `open ↗`, `copy`, `next case`). Mouse and trackpad only, off under reduced motion. Over form fields and dialogs the native cursor and caret stay.

### Browser surfaces

Themed from the palette: text selection (lime on ink), the focus ring (lime, 3px offset), the caret, the scrollbar, the underline offset and the skip link.

## Hover

Defined once (`styles/hover.css` for the look, `HoverSystem.tsx` for the pointer). A component only carries an attribute or class.

| Thing | Mark | On hover |
|---|---|---|
| Text links | `.link-draw`, `data-scramble` | Underline draws from the left; header labels resolve out of code characters |
| Buttons | `data-btn` | Magnetic (up to 7px), a fill wipes in from the pointer's side, press scales to 0.97 |
| Cards | `data-tilt` | Tilt up to 4°, less on wide cards; a specular and a border light follow the pointer |
| Images | `.zoom` | Zoom 1.03, the caption rises |
| Icons | `.brand-icon` | The brand's own colour with a soft glow |

- Every hover has a `:focus-visible` twin.
- Hover rules sit behind `(hover: hover) and (pointer: fine)`: nothing moves on touch, and captions are simply visible there.
- Reduced motion keeps colour, underline and light, and drops movement.

## Icons

- **Brand marks:** `components/icons/BrandIcon.tsx`, from `simple-icons`. Single colour, muted by default.
- **Zid, EasyOrder, Rekaz, LinkedIn:** not in `simple-icons`, so their paths live in `brand-marks.ts`. The platform files taken from their own sites are in `public/brand/platforms/` with single-colour versions.
- **Interface icons:** `components/icons/ui.tsx`: one 16px grid, 1.5px stroke. No emoji.

## 10. Scroll layering (`Stack`)

`src/components/motion/Stack.tsx`. A page is a set of sheets, not one long strip.

- **Structure:** `<Stack>` holds one `<StackUnder>`, then one or more sections inside `<StackOver>`.
- **Under-layer:** `position: sticky`. When it is taller than the screen, its `top` is set to `100svh - height`, so it sticks by its bottom edge. A ResizeObserver keeps that value in sync.
- **While it is covered:** the under-layer scales to 0.94 and fades to 0.15, scrubbed from the moment the next sheet's top enters the viewport until it reaches the top.
- **Over-layer:** an opaque ground (`surface-1` or `bg`), a rounded top edge (20 to 40px) and a soft shadow cast upward.
- **Why sticky and not a GSAP pin:** sticky is native. It stays smooth under Lenis and needs no pin-spacer. GSAP only scrubs the recede.
- **Reduced motion:** the layering stays (it is just scrolling), but nothing scales or fades.
- **Selected work (Home):** the section's height comes from CSS (`--card`, `--n` in `styles/home.css`), so pinning never shifts the layout. See §17.

## 11. Portraits (`Portrait`)

`src/components/media/Portrait.tsx`. Every photo of Mohamed goes through it.

- **Colour:** natural. `npm run photos` (`scripts/photos.mts`) makes the four files from `raw/`; the only grade pulls the hard red studio spill back to a deep wine. No black and white.
- **Reveal:** a sheet lifting into place, the same movement as a page. Hero portraits wait for `onPageReady()`; others play at 80% of the viewport.
- **Hover:** zoom 1.03 and a caption. Keyboard focusable.
- **Images:** static imports with a blur placeholder, quality 90, `sizes` matching the real column. Only a page's hero portrait loads eagerly at high priority.
- **Size limit:** the contact photo's source is small; see section 18.

## 12. Forms

- **Fields:** `.field` uses a `surface-2` fill with a 1px line. On focus it gets a lime ring with a 4px `accent-soft` halo. An invalid field gets a `--danger` ring.
- **Chips:** single-choice groups are native radios inside labels, so arrow keys work. The chosen chip gets a lime ring and its brand mark takes its colour.
- **Labels:** always visible above the field. Optional groups say so in mono on the right.
- **Validation:** on blur, then live once a field has been touched, and on submit. Each error sits under its own field and says how to fix it. On submit, focus moves to the first invalid field.
- **Contact delivery:** there is no backend. A valid form hands a composed message to WhatsApp (wa.me) or to the visitor's email app (mailto). The page says this before and after, shows exactly what was handed over, and never claims the message was sent.
- **Fields on Contact:** project type (required), platform, timeline (optional). No budget field: the site names no prices or budgets, message and name (required), email (optional).

## 13. Performance rules

- **One frame loop:** anything that animates per frame registers with `onFrame` (`src/lib/ticker.ts`); anything that follows scroll registers with `onScroll` / `onScrollEnd` (`src/lib/scroll.ts`, one passive listener, sets `data-scrolling` on `#main`). No other rAF loop or scroll listener.
- **No `backdrop-filter` on large or stacked elements**; a fill stands in for the glass. It stays on small chrome and the chat panel.
- **Off screen means off:** canvases, the footer glow and auto-cycles stop outside the viewport.
- **Held sections** (mosaic, process) use CSS `position: sticky` with a scrubbed timeline, not a ScrollTrigger pin.

- **First paint first:**
  - The motion runtime is a lazy chunk (see Motion). The mobile menu is a lazy component.
  - Background canvases are created after `load`, when idle (`onSettled`): creating it earlier stalled the first paint on the GPU process.
  - The CSS is inlined into every prerendered page (`scripts/postbuild.mts`), as Next's `inlineCss` did.
  - Scripts keep the router's default preload priority: at low priority the first paint came earlier but hydration landed after it, and simulated TBT on /work rose to 600-900ms.
- **Images:** `<Img>` (`src/components/media/Img.tsx`) serves build-time AVIF + WebP variants from `npm run images` with intrinsic width/height. `priority` preloads and loads eagerly (hero portraits, first Work cards); everything else is lazy. Full-length case screenshots are WebP only.
- **Known ceiling:** simulated mobile Lighthouse Performance sits below 90. With JavaScript blocked the same pages score 91 to 97, so the gap is mostly the React runtime, plus about 0.8s of simulated LCP from the three web fonts.
- **Background budget:** see Background scenes.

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
- **Loading UI:** there is none, because every route is prerendered and the page transition holds the old page until the new one is ready.
- **Scroll progress line:** left out on purpose. It would be a third lime element on most screens, against the accent budget. The long sections already show their own progress.

## 15. Checks

These were run at 375, 768 and 1440 on a production build:

- No console errors.
- Layout shift (CLS) is 0.
- No horizontal overflow.
- The header compacts, and hides on a fast scroll down.
- Route transitions and the mobile menu navigation work.
- The same pass was repeated with `prefers-reduced-motion: reduce`.

## 16. Work (`/work`, `/work/[slug]`)

- **Data:** `src/lib/work.ts` is the only reader of `data/` for the UI (server side). Cards and rows get the slim `CardData` from `src/lib/work-card.ts`. The order inside a platform is `ORDER`; Home picks are `PICKS` in `home/SelectedWork.tsx`.
- **Numbers:** none on Work except "2,000+ websites and stores" and the word "selection". No counts, no years (the optional `year` in `data/project-overrides.json` is not shown).
- **Browsing:** one continuous scroll of chapters: Salla, Zid, Shopify, WordPress (`CHAPTER_ORDER` in `lib/work.ts`, only platforms with projects), then Portfolio sites (`#portfolios`), Custom code (`#custom-code`) and "On request" (`#on-request`, EasyOrder and Rekaz, which have no public examples: hidden as chapters, named with a contact link). Each chapter: the mark on a tile, the name, one line of what I do there (`INTRO`), its projects.
- **Rail (`WorkRail`):** the chapters as marks and names, stuck beside the chapters on wide screens and as a sideways strip under the header below 64rem. Scrollspy by IntersectionObserver (a line a third down the screen); one lime line slides to the current link (transform only). Links are plain `#anchors`, scrolled smoothly by Lenis (`scroll-margin-top` on chapters). Links from elsewhere use `workHref(id)`; old `?platform=` links still land on the chapter.
- **Views:** Gallery (default: the first project of a chapter as a wide feature card, the rest two a row) and List (`?view=list`: dense rows, Arabic and English name, industry, market, live link; with a mouse the hovered row's home page follows the pointer by `gsap.quickTo`). The switch is a segmented control with a sliding thumb.
- **Search:** in the command palette. "Find a project" (or Ctrl K) opens it limited to projects (`openPalette("projects")` in `lib/page-events.ts`). Matching folds accents, Arabic marks, hamza forms, ta marbuta and alef maqsura, so Arabic names match as typed.
- **Cards:** the project's colour tints the ground and washes up on hover; the site accent stays lime. The full page scrolls inside the browser on hover; the cursor reads "view case". Touch shows everything without hover.
- **Case pages:** brand-coloured hero, then desktop and phone screenshots that scroll by hand through the whole page (keyboard too), a facts row, "What I built" (one generic sentence per delivery item, `BUILT` in `lib/work.ts`), palette and fonts, and the sticky next project: click, swipe it sideways (it follows the drag and springs back short of 90px), or press the arrow keys.
- **Portfolios and custom code:** laptop and phone on a tinted ground (`DeviceStage`). The custom-code example is this site (`public/showcase/this-site/`). Its anchor is `#custom-code`.
- **Arabic names:** Readex Pro, Arabic subset, not preloaded, `lang="ar" dir="rtl"` on the span only.

## 17. Home (`/`)

Ten bands, each with its own grid, density and ground. Idea: the visitor flies through the work into the work, and every section shows the real store, not a promise.

| # | Section | Composition | Ground |
| --- | --- | --- | --- |
| 1 | Hero (`Hero`, "inspect") | The portrait as an element under devtools: margin, padding and content layers around it, the name set large beside it, "2,000+ websites built", two actions. Desktop: pinned for 150% of the screen, the box turns and comes apart in 3D, four pins name the platforms, then it closes up and the next section slides over. Below 1024px: no pin, the layers part flat with two pins. Reduced motion or no script: the composed layout, still | `grid-calm` (still) |
| 2 | Selected work | Pinned sideways rail with drag; phone and reduced motion: swipe | none |
| 3 | Proof | Ruled figures that roll like an odometer | `wave` |
| 4 | Platforms (`PlatformSwitcher`) | Tactile platform keys beside a panel of 2–3 real projects with live links and one line of what I do there; platforms without public projects show "Examples on request". Auto-cycles every 6s when idle | `grid-calm` (still) |
| – | Platform band | The platforms and their marks, moving (`PlatformBand`) | none |
| 5 | What I can build for you (`RealWork`) | Tabs by need (online store, company site, landing page, portfolio, custom app), then a device frame (desktop / phone) showing real projects' full-page screenshots scrolling, with what was built and live / case links. Tours when idle (8s), with a pause switch that also stops the scrolling | none |
| – | Stack band | Twig, Liquid, PHP, React… moving the other way (`StackBand`) | none |
| 6 | What I build (`ServiceList`) | Frosted glass cards that stick and stack (from 768px); each card shrinks and shades as the next arrives. Behind: a giant blurred "BUILD" (the two slow lime glows were removed in the final pass: generic blobs) | CSS |
| 7 | Process (`Process`, "watch a store get built") | Held for 340svh: one store goes from a drawn sketch to design, the real Mujaddid store with a cart and code, a phone ticked off, live with a first order, then a support change. A step rail with one line per step. Reduced motion: the list beside the finished store | none |
| 8 | Portfolio sites | Carousel of device mockups with drag, arrows and keys, ending on the offer | none |
| 9 | Closing call | Footer call: "Let's build your next store" | grain (CSS) |

- **Numbers:** the site states two figures and no others: "2,000+ websites" and "5+ years", both in `src/lib/stats.ts`. No per-platform counts, bars or "N shown" lines, and no prices, budgets or payment terms. No clock or local time.
- **Auto-advance (`useCycle`, `src/lib/use-cycle.ts`):** a CSS timer bar drives the next step; hover and focus hold it, a pause button stops it (WCAG 2.2.2), it runs only in view and never under reduced motion.
- **Hero portrait:** `npm run hero:portrait` (`scripts/hero-portrait.mts`) crops the camera original in `raw/` waist-up, removes the curtain with `@imgly/background-removal-node` (medium), chokes and feathers the edge 1px, pulls the red curtain light out of skin and clothes, adds soft contrast and clarity, and fades the foot into the alpha. Writes `public/images/me/hero-portrait-cutout.webp` (1020x1890); the home route preloads it.
- **Gap to fill:** the data has no standalone landing page, so that tab shows the closest one and says so (`TODO(Mohamed)` in `RealWork.tsx`). Portfolio and custom app show the same two sites.
- **Heavy pictures:** rail and switcher images mount through `useNear`, because native lazy loading started them during the first paint.
- **Reduced motion:** the hero is its final composition, still, one screen tall, the deck does not stack, the process is a plain list, the carousel and project tour do not auto-move.

## 18. About and Contact

- **About is a long read, every block designed.** In order:
  1. Opening: a portrait sized to the fold (4 of 12 columns, hover zoom and caption), the name, the role line, a short intro. Scene `blueprint`.
  2. `WorkLoop`: real stores on an endless drift. Drag throws it with velocity; hover slows it; a card lifts and takes its brand colour on its edge; every card opens the live site. Reduced motion: no drift, drag still works.
  3. `Chapters`: the story. On wide screens the left column stays and shows the current chapter set big, rolling to the next as the text scrolls; each chapter carries a small picture (code, fanned store screenshots). Phones: inline labels.
  4. `Mosaic`: "2,000+" drawn on one canvas out of tiny real screenshots (sprite sheet from `scripts/mosaic-atlas.mts`, run by `npm run images`). The section holds while the scroll gathers the tiles; the layout is seeded, so it assembles the same way every time, forwards and back. Grey tiles, about one in eleven turns lime, a fine pointer lights the ones under it. Reduced motion: assembled. No scripts: the figure in type.
  5. Experience: role cards at a fixed height; hover or focus reveals the rest inside the card (clip, 520ms in, 380ms out) with a lime glow and a light travelling the border, so nothing below moves. Touch shows everything.
  6. Talk: the whole portrait photograph, uncropped, in a glass frame with a slow parallax, beside the title, the talk's name, its flow on a line the scroll draws, and the Top Achiever announcement that opens full size.
  7. `Toolkit`: three rings of marks (platforms, front-end, tools and AI) that drift and turn with the scroll; pointing at a mark slows them and the centre names it and says what it is for. Phones: cards to swipe. Scene `grid-calm`.
  8. Education, how I work, the action. Scene `blueprint`.
- **No numbers per platform and no pull quote** on About.
- **Contact is a tool** (`/contact`), four bands:
  1. `Reach`: availability, one line, the reply time, on the pointer-reactive `field` scene, beside big keys to reach me. WhatsApp is the lime key and opens with a message ready; email opens mail or copies; LinkedIn, GitHub, Instagram and Facebook take their brand colour on hover. No photo, no clock.
  2. `Builder`: three steps (what you need, platform, details) over a blurred giant START. Step 1 is frosted glass cards with 2 to 3 real project thumbnails each; the picked card lifts and gets a lime rim. Platform marks allow "Not sure yet". Details: timeline chips, message, name, email or WhatsApp. No prices, no budget. A progress bar you can step back through, focus follows the step, errors sit under their fields. Beside it `brief.txt` writes itself in an editor as you answer (the same lines the email carries, from `src/lib/brief.ts`). Sending posts to `/api/contact` (Resend). Success shows what was sent; failure offers the same brief on WhatsApp.
  3. `Examples`: tabs (store, landing page, company site, portfolio), each a real project in desktop and phone, linked.
  4. `Faq`: a chat. Question chips; the answer types into a conversation panel (whole for screen readers and under reduced motion).
- **Closing statement:** left off both pages, which end on their own action.
- **Open facts:** marked `TODO(Mohamed)` in `components/about` and `components/contact`.

## 19. Mini Mohamed (site assistant)

- **What:** Mini Mohamed walks the header's free room on desktop (the foot of the screen on small ones), looks at the pointer, waves, says a short line per page and section, and opens a scripted chat (`components/assistant`, copy in `src/data/assistant.ts` and `assistant-says.ts`). No AI and no network, except the form (`/api/contact`, `kind: "message"`). A typed question the script cannot answer opens the form already filled in, with a WhatsApp button carrying the same question; any typed question can be forwarded.
- **Avatar:** a drawn character in layered SVG (`MiniMohamed.tsx`): curly hair, short beard, black T-shirt, in the toon greys of `tokens.css` with lime shoes. Blink, brows, talking mouth, head tilt and pupils toward the pointer, wave, walk cycle. He stands still while the page scrolls. Reduced motion: no walking.
- **Speech and minimise:** each line shows for 5.2s (3.6s on small screens), once per section, and is hidden from screen readers. Only the figure takes clicks. He can be put away to a small head; the choice is remembered.
- **Panel:** grows from the bottom-right corner (scale 0.94 -> 1 with opacity, 350ms expo out; reduced motion: opacity). A modal dialog: focus moves in, Tab stays inside, Escape closes and returns focus to the figure. Phones: a sheet over the bottom of the screen, page scroll locked.
- **Thread:** the assistant's lines are plain text (no bubble), the visitor's sit in a surface-3 pill. Replies type out with a lime block caret; screen readers get each line whole through `role="log"`. Chips: outlined pills, the brand mark where there is one, staggered in 35ms apart. EN / عربي switches every line, history included; Arabic turns the panel right to left in Readex Pro. Typing Arabic switches to Arabic.
- **Rules for the copy:** facts only from the site (services, platforms, projects, the FAQ, the process). No figures except 2,000+ and 5+. Never a price: the price answer offers WhatsApp, email or a message.

## Open items

- **Site URL:** set `VITE_SITE_URL` (see `.env.example`), for example on Vercel. It is read at build time: canonical links, OG and Twitter images, `sitemap.xml`, `robots.txt` and the JSON-LD all use it. Until it is set they point at `http://localhost:3000`.
