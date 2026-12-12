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
| `--dur-page` | 900ms | Route transition, reveals |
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
- **Smooth scroll.** Desktop only. Lenis runs on `gsap.ticker`, synced with ScrollTrigger. After every route change the scroll is reset and triggers are refreshed. Triggers are also refreshed after `document.fonts.ready` and the window `load` event.
- **Back / forward.** Browser scroll restoration is manual. `TransitionProvider` remembers each path's last scroll position and restores it after the page is measured. A link navigation always starts at the top. A jump first stops any Lenis glide still running; without that the glide drags the new page back to the old position.
- **Only transform and opacity animate.** Never blur, filter, colour or layout properties. The exceptions are small elements and one-off reveals: button wipes and photo sheets (`clip-path`), the brand-icon glow (`filter`), colour and shadow on hover and focus, the services accordion (`grid-template-rows`, so the page below follows it), the drawn link underline (`background-size`) and the service figure's line (`stroke-dashoffset`). The header does not animate its size: it snaps and drops in.
- **Durations:** feedback 120 to 200ms, small moves 350ms. Longer is kept for things that are watched, not waited on: the magnetic follow (500ms), image zoom (600ms), the hero odometer (1.5s), route transitions (about 0.75s) and the work-card page scroll. Keyboard tools (the palette) do not animate.
- **`will-change` is never permanent.** GSAP promotes layers while it animates and releases them after.
- **Scroll-scrubbed, not scroll-triggered fades.** Sections do not fade in one by one. Motion tied to scroll is scrubbed: the stack recede, the Home work rail and git graph, the timeline rule, the footer words and the wave scene.
- **Reduced motion:**
  - No Lenis, so scrolling is native.
  - Reduced, never removed: the short intro (the panel fades, nothing moves) and a short crossfade between pages (`fade`, 0.22s out / 0.28s in).
  - No custom cursor, no magnetic pull, tilt, zoom or scramble.
  - Text reveals are skipped and the text is shown.
  - Each background scene is drawn once and stays still.
  - CSS transitions collapse to about 0ms.

  Nothing is ever left hidden.

## 6. Liquid glass

One surface is glass: the compact header pill (`styles/header.css`). It is a dense tinted fill (`--glass-bg-strong`), `backdrop-filter: blur(14px) saturate(1.4)`, a 1px inner rim brighter at the top, and the medium shadow. Cards that carry `data-tilt` borrow the same specular (`--glass-shine`) on hover.

Glass is used only where something floats over moving content. It is never decoration on static blocks, and `backdrop-filter` stays on small chrome: over an animated background it is re-rendered every frame and its cost grows with the area. (An earlier four-panel version on Home cost 117 of 298 frames in the first scroll segment, against 22 without the blur.)

## 7. Background scenes

One engine (`SceneEngine.tsx`), five painters (`scenes.ts`). A section asks for a scene with `data-scene`; `data-pointer` lets it react to the mouse.

| Scene | Where | Motion |
|---|---|---|
| `field` | Home hero, Contact hero, system pages | Pixels that turn into code near a light |
| `grid-calm` | Reading sections | The grid drifting very slowly |
| `rain` | The whole Work page | A few slow columns of glyphs, quieter in the middle |
| `wave` | Hand-overs (Home proof strip, footer statement) | Moves only with scroll |
| `blueprint` | About | Still construction lines with the real measurements of the screen |

- **Pointer reaction only in the Home hero and the Contact hero** and Home "Under the hood". Everywhere else the background does not follow the mouse.
- **Why a canvas per section, not one fixed canvas:** the layers that slide over each other are opaque, so a single canvas behind the page would be hidden by them. Each section that is on screen gets a screen-sized sticky canvas; sections off screen have none.
- **Cross-fade:** the section covering most of the screen is at full strength, the others at 0.4, with soft top and bottom edges.
- **Budget:** one rAF loop. Still and scroll-only scenes redraw only when something changes. Covered stack layers are skipped. Device pixel ratio capped at 1.5. Touch and low-end devices get wider grids, no glyphs in the field and 30fps. Started on idle.
- **Reduced motion:** one still frame per section.

Why not blobs or shaders: the brief bans generic glowing blobs, and 2D canvas stays within the CPU cost of the old background. Code glyphs come from the owner's own world.

## 8. Primitives (`src/components/ui`)

| Component | Notes |
|---|---|
| `Container` | 1440px max width with fluid gutters. Polymorphic `as`. |
| `Button` | `primary` (lime fill, one per screen) and `ghost` (1px inset outline). Sizes `sm`/`md`/`lg`, at least 40 to 56px tall. Hover is defined in Hover. Internal links go through the page transition, `http` links open in a new tab, and `mailto:` stays as it is. |
| `CopyEmail` / `Toaster` | One way to copy the address, with a short confirmation toast (`src/lib/toast.ts`). |
| `SplitReveal` | GSAP SplitText masked reveal by line or word. Re-splits on resize and font load. Waits for the intro and transition (`onPageReady`). Triggered on load or on scroll. Includes a failsafe so text is never left hidden. |

## 9. Layout chrome

### Header

- **At the top:** a full-width bar on a fade of the page ground, no live blur. Logo and a mono breadcrumb (`~/work/talapearll`) on the left; the four pages in the centre; search with its shortcut, availability and "Start a project" on the right.
- **Past 120px:** a floating glass pill that drops in. `backdrop-filter` is used only here, on a small area.
- **Active page:** a lime rule that slides to the current link (measured, then moved with a transform).
- **Scrolling:** it steps away on a fast scroll down (over 0.9px/ms) and returns on any scroll up, near the top, or on keyboard focus.
- **Availability:** a still dot with its words, from 1360px wide. A dot alone says nothing, so below that width both are left out.
- **Mobile menu:** full screen with large staggered links and their paths, "Start a project", "Find a project", social marks, email and "Egypt, working remote". No clock. No blur. The burger folds into a cross. Focus is trapped, `main` and the footer are inert, Esc closes and focus returns to the button.

### Command palette

Ctrl+K / ⌘K, the header search button, or "Find a project" on phones. A modal `<dialog>` with a combobox over a list: pages, copy email, open WhatsApp, and every project by name or platform. Arrows move, Enter opens, Esc closes, Tab stays inside. It has no open animation because it is a keyboard tool.

### Footer

- **Closing statement:** "Have a store to launch or a site to fix?" with Start a project and WhatsApp, on the wave scene. Its words light as you scroll in. Hidden on /about and /contact, which end on their own action.
- **Columns:** Pages; "2,000+ websites" with each platform's brand mark (each opens Work filtered to it, no per-platform counts); Contact (copy email, social marks); where (Egypt, remote) and the reply window. No clock.
- **Wordmark:** the name set to the full width, revealed letter by letter on scroll.
- **Last line:** copyright, "built with React Router · GSAP · Lenis" with a link to the source, and back to top.

### Page transitions

The View Transitions API around `router.push` (`TransitionProvider.tsx`, `styles/transitions.css`). The header and cursor are named separately, so they stay put.

| Kind | When | What moves |
|---|---|---|
| `lift` | Page to page | The old page recedes, the next slides over it |
| `back` | Going up a level | The reverse |
| `morph` | Work card to project | The card's image grows into the project hero |
| `swipe` | Project to next project | Sideways, from the sticky "Next project" block |
| anchor | Same page | Lenis scroll, then a short lime wash where you land |

- **Why the browser API, not GSAP Flip or React `<ViewTransition>`:** the old page is held as a picture while React Router renders the new route, so nothing is duplicated in the DOM, and the picture is the size of the screen.
- **Reduced motion:** every kind becomes `fade`, a short crossfade with no movement.
- **Never animated:** back/forward (it restores the scroll position) and browsers without the API.
- **Failsafe:** a route that takes over 3s skips the animation.

### Intro loader

Two versions, chosen by an inline head script (`html[data-intro]`), and in the server HTML so the page never flashes underneath it:

- `play`: the first desktop visit in a browser session. The logo draws itself, a lime line fills, the panel lifts away (GSAP).
- `short`: repeat visits, lite devices (`html[data-lite]`) and reduced motion. CSS only, about 0.75s: the line fills, the logo holds a beat, the panel fades. Under reduced motion the line is simply full and only the fade remains.

Lite means a coarse pointer, a viewport under 768px, Save-Data or a 2G connection. Not "3g": Chrome's `effectiveType` is an RTT estimate and reports "3g" on ordinary desktop broadband. Completion is flagged with `html[data-intro-done]`, so `data-intro` keeps the mode while the panel is still fading. A CSS failsafe hides the loader after 4s if JavaScript never runs.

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
- **Header:** "2,000+ websites and stores in 5+ years" and the sentence that the projects below are a selection.
- **Filter bar:** every platform from `src/lib/platforms.ts` as a chip (logo and name, no counts). One with nothing in the selection says so. WooCommerce is part of WordPress.
- **URL:** `?platform=` and `?view=index` are the state (links, back and reload keep it). The footer and Home link to `?platform=`. `#salla`, `#zid` … are the section anchors.
- **Views:** Gallery (one section per platform with entries, two large cards a row) and Index (a dense table, same groups). Search matches English, Arabic and host names, ignoring accents, hamza and ta marbuta.
- **Filter motion:** GSAP Flip on platform changes only, with `absolute: false, scale: true`. Typing in the search does not animate, and neither does reduced motion.
- **Cards:** the project's colour tints the ground and washes up on hover; the site accent stays lime. The full page scrolls inside the browser on hover. Touch shows everything without hover.
- **Case pages:** brand-coloured hero, then desktop and phone screenshots that scroll by hand (keyboard too), a facts row, "What I built" (one generic sentence per delivery item, `BUILT` in `lib/work.ts`), palette and fonts, and the sticky next project with the swipe transition.
- **Years:** optional `year` per project in `data/project-overrides.json`. The Year column and fact appear only when set.
- **Portfolios and custom code:** laptop and phone on a tinted ground (`DeviceStage`). The custom-code example is this site (`public/showcase/this-site/`). Its anchor is `#custom-code`.
- **Arabic names:** Readex Pro, Arabic subset, not preloaded, `lang="ar" dir="rtl"` on the span only.

## 17. Home (`/`)

Nine sections, each with its own grid, density and scene.

| # | Section | Composition | Scene |
| --- | --- | --- | --- |
| 1 | Hero | Headline and actions on 8 columns, cut-out portrait on 4; phone: portrait beside the name | `field`, pointer |
| 2 | Proof | Ruled 5/2/3/2 figures that roll like an odometer | `wave` |
| 3 | Platforms | List with share bars beside a detail panel; phone: two columns | `grid-calm` |
| 4 | Selected work | Pinned sideways rail with drag; phone and reduced motion: swipe | none |
| 5 | Under the hood | Editor with a live preview; a line and its output light together | `field`, pointer |
| 6 | Services | Expanding rows, one open, own line drawings | `blueprint` |
| 7 | Process | `git log --graph` drawn by the scroll | `rain` |
| 8 | Portfolio sites | Uneven pair of devices and the offer | none |
| 9 | Closing call | Footer statement: start a project, WhatsApp, email | footer |

- **Numbers:** the site states two figures and no others: "2,000+ websites" and "5+ years", both in `src/lib/stats.ts`. No per-platform counts, bars or "N shown" lines, and no prices, budgets or payment terms. No clock or local time.
- **Code samples:** `src/lib/snippets.ts`, highlighted at build time by `src/lib/highlight.ts` (no library). A line ending `@@part` is linked to the preview element with that `data-part`. Preview data is labelled as sample data.
- **Heavy pictures:** rail and board images mount through `useNear`, because native lazy loading started them during the first paint. Mobile Lighthouse performance: 81 (median of 5), CLS 0.

## 18. About and Contact

- **About is a long read.** Opening spread (full-height portrait, name), story chapters with margin notes and one pull quote, experience, the talk and award, a skills glossary, education and principles. One layering moment: the talk slides over experience. Scenes: `blueprint` and `grid-calm`, no pointer reaction.
- **Contact is a tool.** A compact head (`field`, pointer) with the fast ways to reach me, then the form beside a live `message.txt` preview of exactly what will be handed over, then a native `<details>` FAQ.
- **Closing statement:** left off both pages, which end on their own action.
- **Contact photo:** cropped in from a 576px source and drawn at 245px at most.
- **Open facts:** marked `TODO(Mohamed)` in `components/about` and `components/contact`.

## Open items

- **Site URL:** set `VITE_SITE_URL` (see `.env.example`), for example on Vercel. It is read at build time: canonical links, OG and Twitter images, `sitemap.xml`, `robots.txt` and the JSON-LD all use it. Until it is set they point at `http://localhost:3000`.
