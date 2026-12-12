import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import { useLocation } from "react-router";
import Logo from "@/components/brand/Logo";
import Button from "@/components/ui/Button";
import { Search } from "@/components/icons/ui";
import TransitionLink from "@/components/transition/TransitionLink";
import { scramble } from "@/components/providers/HoverSystem";
import { isActivePath, nav } from "@/lib/site";
import { onIdle } from "@/lib/idle";
import { FINE_POINTER_QUERY, getMotion, onMotion, prefersReducedMotion } from "@/lib/motion";
import type { PaletteProject } from "./CommandPalette";
import { PALETTE_EVENT, type PaletteScope } from "@/lib/page-events";

// Not part of the first load: each arrives when it is first wanted (or at idle).
const MobileMenu = lazy(() => import("./MobileMenu"));
const CommandPalette = lazy(() => import("./CommandPalette"));

const noop = () => () => {};
const onClient = () => true;
const onServer = () => false;
const shortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘\u00a0K" : "Ctrl\u00a0K");

/**
 * hero: over the first screen, wide and nearly invisible.
 * pill: past it, a compact centred pill of liquid glass.
 * tab:  on a fast scroll down, tucked up to the mark and the current section.
 */
type HeaderState = "hero" | "pill" | "tab";

/** Pixels per millisecond: a scroll down faster than this tucks the pill away. */
const FAST = 2;
const MORPH = { duration: 0.6, ease: "mh-in-out" } as const;

type FlipPlugin = typeof import("gsap/Flip")["Flip"];
let flipPlugin: FlipPlugin | null = null;
let flipLoading: Promise<FlipPlugin> | null = null;
const loadFlip = () =>
  (flipLoading ??= import("gsap/Flip").then(({ Flip }) => {
    getMotion()?.gsap.registerPlugin(Flip);
    flipPlugin = Flip;
    return Flip;
  }));

/** The glass shape: insets from the header box, corner radius, opacity. */
type Geo = { t: number; l: number; r: number; b: number; rad: number; o: number };

/** Chromium is the only engine that draws an SVG filter as a backdrop-filter. */
const refracts = () =>
  typeof navigator !== "undefined" &&
  !!(navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands.some((b) =>
    /Chromium/.test(b.brand),
  );

/**
 * The refraction map for the glass edge: neutral grey everywhere, and within a
 * band along the edge of the pill, red and green push the backdrop toward the
 * centre (a lens bends light at its rim). Drawn once per resting shape.
 */
function refractionMap(w: number, h: number, box: DOMRect, radius: number, band = 14) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(c.width, c.height);
  const d = img.data;
  const r = Math.min(radius, box.height / 2);
  const x0 = box.left + r;
  const x1 = box.right - r;
  const y0 = box.top + r;
  const y1 = box.bottom - r;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      let R = 128;
      let G = 128;
      // Nearest point on the rounded rectangle's inner core.
      const qx = Math.max(x0, Math.min(x1, x));
      const qy = Math.max(y0, Math.min(y1, y));
      const vx = x - qx;
      const vy = y - qy;
      const len = Math.hypot(vx, vy);
      const inside = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom && len <= r;
      if (inside && len > 0) {
        const edge = r - len; // distance to the rim
        if (edge < band) {
          const k = (1 - edge / band) ** 2;
          R = 128 + (vx / len) * k * 127;
          G = 128 + (vy / len) * k * 127;
        }
      }
      d[i] = R;
      d[i + 1] = G;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

/** The heading of the section under the header line, for the tucked tab. */
function currentSection(): string {
  const line = 96;
  const sections = document.querySelectorAll<HTMLElement>("[data-page-sheet] section[aria-labelledby], [data-page-sheet] section[aria-label]");
  for (const s of sections) {
    const r = s.getBoundingClientRect();
    if (r.top <= line && r.bottom > line) {
      const id = s.getAttribute("aria-labelledby");
      const text = (id ? document.getElementById(id)?.textContent : s.getAttribute("aria-label")) ?? "";
      return text.replace(/\s+/g, " ").trim();
    }
  }
  return "";
}

/**
 * The header: one piece of liquid glass that changes shape.
 * Over the hero it is a wide, almost invisible bar. Past the hero it morphs (one
 * continuous GSAP Flip, never a swap) into a centred pill: backdrop blur and
 * saturation, a refracting edge (Chromium), a specular highlight that follows the
 * pointer and a lit rim, with a thin lime line that measures the page scrolled.
 * A fast scroll down tucks it up to a small tab (the mark and the current
 * section); any scroll up brings the pill back. The current page sits on a lime
 * blob that slides and stretches to the item under the pointer.
 *
 * The glass is a full-width layer clipped to the shape (clip-path driven by CSS
 * variables), so the morph moves no layout: only clip, transform and opacity.
 */
export default function Header({ projects }: { projects: PaletteProject[] }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const keys = useSyncExternalStore(noop, shortcut, () => "⌘K");
  // When the preloader plays, the header mark draws itself as the slats lift.
  const [logoDelay] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.intro === "play" ? 1.25 : 0.15,
  );
  const header = useRef<HTMLElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const liquid = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const state = useRef<HeaderState>("hero");
  const mapImage = useRef<SVGFEImageElement>(null);
  const rim = useRef<SVGRectElement>(null);
  const sectionLabel = useRef<HTMLParagraphElement>(null);
  const blobAt = useRef<number>(-1);
  const geo = useRef<Geo>({ t: 0, l: 0, r: 0, b: 0, rad: 18, o: 0 });

  /** Write the shape: CSS variables for the clipped layers, attributes for the rim. */
  const paint = useCallback(() => {
    const g = glass.current;
    const h = header.current;
    if (!g || !h) return;
    const { t, l, r, b, rad, o } = geo.current;
    g.style.setProperty("--gt", `${t}px`);
    g.style.setProperty("--gl", `${l}px`);
    g.style.setProperty("--gr", `${r}px`);
    g.style.setProperty("--gb", `${b}px`);
    g.style.setProperty("--grad", `${rad}px`);
    g.style.setProperty("--go", String(o));
    const rect = rim.current;
    if (rect) {
      rect.setAttribute("x", String(l + 0.5));
      rect.setAttribute("y", String(t + 0.5));
      rect.setAttribute("width", String(Math.max(0, h.offsetWidth - l - r - 1)));
      rect.setAttribute("height", String(Math.max(0, h.offsetHeight - t - b - 1)));
      rect.setAttribute("rx", String(Math.max(0, rad - 0.5)));
    }
  }, []);

  /** Fit the glass (and the refraction map) to the row's resting shape. */
  const fitGlass = useCallback(
    (animate: boolean) => {
      const r = row.current;
      const h = header.current;
      if (!r || !h) return;
      const box = r.getBoundingClientRect();
      const outer = h.getBoundingClientRect();
      const s = state.current;
      const next: Geo = {
        t: box.top - outer.top,
        l: box.left - outer.left,
        r: outer.right - box.right,
        b: outer.bottom - box.bottom,
        rad: s === "hero" ? 18 : box.height / 2,
        o: s === "hero" ? 0 : 1,
      };
      const motion = getMotion();
      if (animate && motion && !prefersReducedMotion()) {
        motion.gsap.to(geo.current, { ...next, ...MORPH, overwrite: "auto", onUpdate: paint });
      } else {
        motion?.gsap.killTweensOf(geo.current);
        geo.current = next;
        paint();
      }
      if (s !== "hero" && mapImage.current && refracts()) {
        const url = refractionMap(outer.width, outer.height, new DOMRect(next.l, next.t, box.width, box.height), box.height / 2);
        mapImage.current.setAttribute("href", url);
        mapImage.current.setAttribute("width", String(outer.width));
        mapImage.current.setAttribute("height", String(outer.height));
      }
    },
    [paint],
  );

  /** Change shape: the content groups FLIP from where they were, the glass follows. */
  const setShape = useCallback(
    (next: HeaderState) => {
      const h = header.current;
      if (!h || state.current === next) return;
      const motion = getMotion();
      const targets = h.querySelectorAll<HTMLElement>("[data-flip]");
      const apply = () => {
        state.current = next;
        h.dataset.state = next;
        // Written before the shape is measured: the label sets the tab's width.
        if (next === "tab" && sectionLabel.current) sectionLabel.current.textContent = currentSection() || sectionLabel.current.dataset.crumb || "";
      };
      if (!motion || prefersReducedMotion()) {
        apply();
        fitGlass(false);
        return;
      }
      const Flip = flipPlugin;
      if (!Flip) {
        apply();
        fitGlass(true);
        void loadFlip();
        return;
      }
      const flipState = Flip.getState(targets);
      apply();
      fitGlass(true);
      Flip.from(flipState, {
        ...MORPH,
        scale: true,
        simple: true,
        onEnter: (els) => motion.gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.25 }),
        onLeave: (els) => motion.gsap.to(els, { opacity: 0, duration: 0.15 }),
      });
    },
    [fitGlass],
  );

  // Scroll: hero / pill by position (with hysteresis), tab by speed, progress always.
  useEffect(() => {
    const h = header.current;
    if (!h) return;
    let raf = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let sectionAt = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame((now) => {
        const y = window.scrollY;
        const delta = y - lastY;
        const speed = delta / Math.max(16, now - lastT);
        const edge = Math.min(window.innerHeight * 0.6, 560);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        glass.current?.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : "0");
        const s = state.current;
        if (y < edge - 40) setShape("hero");
        else if (s === "hero" && y > edge + 40) setShape("pill");
        else if (s === "pill" && speed > FAST && !h.contains(document.activeElement)) setShape("tab");
        else if (s === "tab" && delta < -6) setShape("pill");
        if (state.current === "tab" && now - sectionAt > 250 && sectionLabel.current) {
          sectionAt = now;
          const text = currentSection();
          if (text && text !== sectionLabel.current.textContent) {
            sectionLabel.current.textContent = text;
            fitGlass(true);
          }
        }
        lastY = y;
        lastT = now;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const cancel = onMotion(() => void loadFlip());
    return () => {
      cancelAnimationFrame(raf);
      cancel();
      window.removeEventListener("scroll", onScroll);
    };
  }, [setShape, fitGlass]);

  // A new page starts at the top: back to the hero shape at once.
  useLayoutEffect(() => {
    if (window.scrollY < 40 && state.current !== "hero") {
      state.current = "hero";
      if (header.current) header.current.dataset.state = "hero";
    }
    fitGlass(false);
  }, [pathname, fitGlass]);

  useEffect(() => {
    if (refracts()) glass.current?.setAttribute("data-refract", "");
    const onResize = () => fitGlass(false);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [fitGlass]);

  // The specular highlight follows the pointer across the glass.
  useEffect(() => {
    const h = header.current;
    const g = glass.current;
    if (!h || !g || !window.matchMedia(FINE_POINTER_QUERY).matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = h.getBoundingClientRect();
        g.style.setProperty("--sx", `${e.clientX - r.left}px`);
        g.style.setProperty("--sy", `${e.clientY - r.top}px`);
        g.dataset.lit = "";
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      delete g.dataset.lit;
    };
    h.addEventListener("pointermove", move);
    h.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      h.removeEventListener("pointermove", move);
      h.removeEventListener("pointerleave", leave);
    };
  }, []);

  /** Move the lime blob under item i (the current page when i is -1 and there is one). */
  const placeBlob = useCallback(
    (i: number, animate: boolean) => {
      const ul = list.current;
      const blob = liquid.current;
      if (!ul || !blob) return;
      const links = ul.querySelectorAll<HTMLElement>("[data-nav-link]");
      const active = [...links].findIndex((l) => l.getAttribute("aria-current") === "page");
      const at = i >= 0 ? i : active;
      const target = links[at];
      const width = ul.offsetWidth;
      if (!target || !width) {
        blob.style.opacity = "0";
        blobAt.current = -1;
        return;
      }
      const left = target.offsetLeft + 2;
      const right = width - (target.offsetLeft + target.offsetWidth) + 2;
      const motion = getMotion();
      const from = blobAt.current;
      blobAt.current = at;
      blob.style.opacity = "1";
      if (!animate || !motion || prefersReducedMotion() || from < 0) {
        motion?.gsap.killTweensOf(blob);
        blob.style.setProperty("--bl", `${left}px`);
        blob.style.setProperty("--br", `${right}px`);
        return;
      }
      // Liquid: the leading edge goes first, the trailing edge catches up, so the
      // blob stretches on the way and settles round.
      const forward = at > from;
      motion.gsap.to(blob, { "--bl": `${left}px`, duration: forward ? 0.5 : 0.32, ease: "mh-out", overwrite: "auto" });
      motion.gsap.to(blob, { "--br": `${right}px`, duration: forward ? 0.32 : 0.5, ease: "mh-out", overwrite: "auto" });
    },
    [],
  );

  useLayoutEffect(() => {
    placeBlob(-1, blobAt.current >= 0);
    const onResize = () => placeBlob(-1, false);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [pathname, placeBlob]);

  const hoverItem = (i: number, e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    placeBlob(i, true);
    // The ink copy over the blob scrambles with the label under it.
    const ink = liquid.current?.querySelectorAll<HTMLElement>("[data-ink]")[i];
    if (ink && !prefersReducedMotion()) scramble(ink);
  };

  const [paletteScope, setPaletteScope] = useState<PaletteScope>("all");
  const openPalette = useCallback((scope: PaletteScope = "all") => {
    setPaletteScope(scope);
    setMenuOpen(false);
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (paletteOpen) closePalette();
        else openPalette();
      }
    };
    const onAsk = (e: Event) => openPalette((e as CustomEvent<PaletteScope>).detail);
    window.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, onAsk);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PALETTE_EVENT, onAsk);
    };
  }, [paletteOpen, openPalette, closePalette]);

  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) return;
    return onIdle(() => setMenuMounted(true), 4000);
  }, []);

  // The 404 page is prerendered once (as /404, served as /404.html), so an unknown
  // address reads "~/404" until hydration; the prerender and first client render agree.
  const hydrated = useSyncExternalStore(noop, onClient, onServer);
  const known = nav.some((n) => n.href === pathname) || projects.some((p) => pathname === `/work/${p.slug}`);
  const crumb = pathname === "/" ? "~" : known || hydrated ? `~${pathname}` : "~/404";

  return (
    <>
      <header
        ref={header}
        className="site-header"
        data-state="hero"
        data-menu={menuOpen ? "" : undefined}
        onFocusCapture={() => state.current === "tab" && setShape("pill")}
      >
        {/* The refraction filter (Chromium): its map is drawn to the pill's shape. */}
        <svg className="absolute size-0" aria-hidden="true" focusable="false">
          <filter id="mh-refract" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage ref={mapImage} x="0" y="0" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>

        <div ref={glass} className="glass" aria-hidden="true">
          <span className="glass__body" />
          <span className="glass__spec" />
          <svg className="glass__rim">
            <defs>
              <linearGradient id="mh-rim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: "var(--glass-rim-top)" }} />
                <stop offset="0.5" style={{ stopColor: "var(--glass-border)" }} />
                <stop offset="1" style={{ stopColor: "var(--glass-border)" }} />
              </linearGradient>
            </defs>
            <rect ref={rim} fill="none" stroke="url(#mh-rim)" strokeWidth="1" />
          </svg>
          <span className="glass__progress" />
        </div>

        <div ref={row} className="header-row">
          <div data-flip="brand" className="header-brand">
            <TransitionLink href="/" aria-label="Mohamed Hisham, home" className="-m-2 flex min-h-11 shrink-0 items-center rounded-lg p-2">
              <Logo className="h-7 w-auto" delay={logoDelay} />
            </TransitionLink>
            <p className="header-crumb" title={crumb}>
              <span className="sr-only">You are at </span>
              {crumb}
            </p>
            <p ref={sectionLabel} className="header-section" data-crumb={crumb} aria-hidden="true" />
          </div>

          <nav data-flip="nav" aria-label="Main" className="header-nav">
            <ul ref={list} className="relative flex items-center" onPointerLeave={() => placeBlob(-1, true)}>
              {nav.map((item, i) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <TransitionLink
                      href={item.href}
                      data-nav-link
                      aria-current={active ? "page" : undefined}
                      onPointerEnter={(e) => hoverItem(i, e)}
                      onFocus={() => placeBlob(i, true)}
                      onBlur={() => placeBlob(-1, true)}
                      className="header-link"
                    >
                      <span data-scramble>{item.label}</span>
                    </TransitionLink>
                  </li>
                );
              })}
              {/* The blob: a lime pill clipped to one item, with the labels re-drawn on it in ink. */}
              <li aria-hidden="true" className="contents">
                <div ref={liquid} className="nav-blob">
                  {nav.map((item) => (
                    <span key={item.href} className="header-link">
                      <span data-ink>{item.label}</span>
                    </span>
                  ))}
                </div>
              </li>
            </ul>
          </nav>

          <div data-flip="actions" className="header-actions">
            <button
              type="button"
              onClick={() => openPalette()}
              aria-label="Search pages and projects"
              aria-keyshortcuts="Control+K Meta+K"
              className="header-search"
            >
              <Search className="size-4" />
              <kbd className="hidden font-mono md:inline">{keys}</kbd>
            </button>
            <div className="hidden md:block">
              <Button href="/contact" size="sm">
                Start a project
              </Button>
            </div>
            <button
              ref={toggleRef}
              type="button"
              className="burger relative flex size-11 items-center justify-center rounded-full md:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => {
                setMenuMounted(true);
                setShape(state.current === "tab" ? "pill" : state.current);
                setMenuOpen((o) => !o);
              }}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <Suspense fallback={null}>
        {menuMounted && <MobileMenu open={menuOpen} onClose={closeMenu} onSearch={() => openPalette()} toggleRef={toggleRef} />}
        {paletteMounted && <CommandPalette open={paletteOpen} onClose={closePalette} projects={projects} scope={paletteScope} />}
      </Suspense>
    </>
  );
}
