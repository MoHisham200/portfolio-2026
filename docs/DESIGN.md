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

Why:

- **Near-black, not `#000`.** Pure black next to white text vibrates and looks harsh on OLED screens. A green-leaning off-black (`#0B0C0B`) sits naturally next to the lime, and the brief asks for "calm, easy on the eyes".
- **Layered surfaces.** Depth comes from four steps of lightness, not from heavy shadows. Glass panels sit on top of these.
- **Warm white.** `#F2F4F0` is the logo's white. It is softer than `#FFF` for long reading, and still passes AAA.
- **Greys tinted green.** They are mixed toward the ground's hue, so they never look like flat default grey.
- **Contrast.** Every text colour passes WCAG AA (4.5:1) on every surface. Muted text passes AAA on all of them. Subtle text is used at 4.5:1 or better, and only on `--bg`/`--surface-1`, or as large text on `--surface-3`.
- **Accent budget.** The lime appears at most once or twice per screen: the primary action, the active nav dot, the cursor, focus rings, and the lit glyphs in the background. It is never used for large fills or body text.
- **Other colours.** Other accents are allowed only inside a project's own brand block on the Work page.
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
- **Smooth scroll.** Lenis runs on `gsap.ticker`, synced with ScrollTrigger. After every route change the scroll is reset and triggers are refreshed.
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

A fallback without `backdrop-filter` uses a denser fill (`--glass-bg-strong`). Glass is used only where something floats over moving content: the header bar and glass buttons. It is never decoration on static blocks.

## 7. Interactive background

`FieldBackground` is a 2D canvas: a grid of small square pixels, like a code editor's whitespace dots.

- **Near the cursor:** pixels within about 150px bend away from it and turn into lime code glyphs (`{ } < > / ; = …`). The light trails off softly because each point eases its own light value.
- **When the cursor rests (after 2.5s) and on touch screens:** a dim light drifts slowly across the field, so the page never feels dead.
- **On scroll:** the field drifts upward at 0.15× scroll speed, which adds depth. Scroll speed sends a soft sine wave through it.
- **Vignette:** a radial vignette in `--bg` keeps the edges and the reading column quiet.
- **Performance:**
  - One pass per frame, about 1,500 points at 1440×900.
  - Calm dots are batched into a single path, so only the lit ones are drawn one by one.
  - Device pixel ratio is capped at 2 (1.5 on mobile).
  - Paused while the tab is hidden.
- **Mobile:** wider grid (40px), smaller light radius, no glyphs, and a 30fps cap.
- **Reduced motion:** one static frame with a fixed soft light. No animation loop and no motion listeners.

Why not blobs or shaders: the brief bans generic glowing blobs. A field of code glyphs comes from the owner's own world (he writes code), so it earns its place as a texture.

## 8. Primitives (`src/components/ui`)

| Component | Notes |
|---|---|
| `Container` | 1440px max width with fluid gutters. Polymorphic `as`. |
| `Section` | Vertical rhythm (`--section-y`), optional full screen height, contained by default. Sections will carry solid grounds so later ones can layer over earlier ones on scroll. |
| `Button` | `primary` (lime fill, one per screen), `ghost` (1px inset outline) and `glass` (liquid glass). Sizes `sm`/`md`/`lg`, at least 40 to 56px tall. On hover the colour steps and the optional arrow moves forward. On press it scales to 0.97. Internal links go through the page transition, `http` links open in a new tab, and `mailto:` stays as it is. |
| `GlassPanel` | Liquid-glass surface with a pointer-following specular. `strong` gives a denser fill. |
| `Tag` | Mono chip, neutral or accent (accent marks the one selected chip). |
| `Magnetic` | Pulls its child toward the pointer (`strength` 0 to 1). Fine pointers only, off under reduced motion. |
| `SplitReveal` | GSAP SplitText masked reveal by line or word. Re-splits on resize and font load. Waits for the intro and transition (`onPageReady`). Triggered on load or on scroll. Includes a failsafe so text is never left hidden. |

## 9. Layout chrome

- **Header:**
  - A glass bar inside the container, with the animated logo, Home/Work/About/Contact and a "Let's talk" button.
  - The active page shows a lime square dot (the same pixel as the background field) and white text.
  - The bar slides away when you scroll down and comes back on any scroll up, near the top, on keyboard focus, and while the menu is open.
- **Mobile menu:**
  - Full screen, opened with a top-down curtain wipe. Large display links rise in a stagger.
  - Email, socials and the Cairo clock follow underneath.
  - Closes on Esc, on a link, or on resize to desktop.
  - Uses `inert` and `aria-hidden` when closed, `aria-expanded` on the button, and locks scroll.
- **Footer:**
  - A big statement call to action, then email, links (WhatsApp, LinkedIn, GitHub, Facebook, Instagram), live Cairo time, back to top and copyright.
  - Text links use a drawn arrow. There are no brand-icon look-alikes.
- **Page transition:**
  - A `--surface-1` curtain rises from the bottom (`mh-in-out`, 0.7s) while the page drifts up and dims.
  - The destination path is printed in mono (`~/work`).
  - The route changes under the curtain, then the curtain lifts off the top as the new page settles up into place.
  - Back/forward and reduced motion skip the curtain.
- **Intro loader:**
  - Plays on the first visit in a browser session: the logo draws itself, a lime line fills, and the panel lifts away.
  - It is in the server HTML, so the page never flashes underneath it.
  - An inline head script skips it on repeat visits and under reduced motion.
  - A CSS failsafe hides it after 4s if JavaScript never runs.
- **Cursor:**
  - A lime ring trails a dot.
  - Over links and buttons the ring opens up with a soft lime wash. Over text fields it gives way to the native caret.
  - Mouse and trackpad only.
- **Browser surfaces:** themed from the palette. That covers text selection (lime on ink), the focus ring (lime, 3px offset), the caret, the scrollbar, the underline offset and the skip link.

## 10. Checks

These were run at 375, 768 and 1440 on a production build:

- No console errors.
- Layout shift (CLS) is 0.
- No horizontal overflow.
- The header hides on scroll.
- Route transitions and the mobile menu navigation work.
- The same pass was repeated with `prefers-reduced-motion: reduce`.

## Open items

- **Site URL:** set `NEXT_PUBLIC_SITE_URL` (for example on Vercel) so OG image URLs are absolute to the real domain. Until then they point at `http://localhost:3000`.
- **Section layering:** the layering on scroll is added together with the real sections.
