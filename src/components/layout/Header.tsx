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
import { onScroll } from "@/lib/scroll";
import { followPointer } from "@/lib/ticker";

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

const SECTIONS = "[data-page-sheet] section[aria-labelledby], [data-page-sheet] section[aria-label]";
/** The header line, px from the top of the screen. */
const LINE = 96;

const headingOf = (s: Element) => {
  const id = s.getAttribute("aria-labelledby");
  const text = (id ? document.getElementById(id)?.textContent : s.getAttribute("aria-label")) ?? "";
  return text.replace(/\s+/g, " ").trim();
};

/**
 * Keeps track of the section under the header line (for the tucked tab) with an
 * observer over that one line, so scrolling reads no layout.
 */
function watchSections() {
  const under = new Set<Element>();
  let observer: IntersectionObserver | null = null;
  const watch = () => {
    observer?.disconnect();
    under.clear();
    observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target))),
      { rootMargin: `-${LINE}px 0px -${Math.max(0, window.innerHeight - LINE - 1)}px 0px` },
    );
    document.querySelectorAll(SECTIONS).forEach((s) => observer!.observe(s));
  };
  return {
    watch,
    // The first in page order, as the sections are laid over one another.
    current: () => {
      const first = [...under].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
      return first ? headingOf(first) : "";
    },
    stop: () => observer?.disconnect(),
  };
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
  const sections = useRef<ReturnType<typeof watchSections> | null>(null);
  const rim = useRef<SVGRectElement>(null);
  const progress = useRef<HTMLElement>(null);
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
        if (next === "tab" && sectionLabel.current) sectionLabel.current.textContent = sections.current?.current() || sectionLabel.current.dataset.crumb || "";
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
    let lastY = window.scrollY;
    let lastT = performance.now();
    let sectionAt = 0;
    let shown = "";
    const off = onScroll(({ y, max, vh }) => {
      const now = performance.now();
      const delta = y - lastY;
      const speed = delta / Math.max(16, now - lastT);
      const edge = Math.min(vh * 0.6, 560);
      const p = max > 0 ? (y / max).toFixed(3) : "0";
      // The fill's own transform: no variable, so nothing else is restyled or repainted.
      if (p !== shown && progress.current) progress.current.style.transform = `scaleX(${(shown = p)})`;
      const s = state.current;
      if (y < edge - 40) setShape("hero");
      else if (s === "hero" && y > edge + 40) setShape("pill");
      else if (s === "pill" && speed > FAST && !h.contains(document.activeElement)) setShape("tab");
      else if (s === "tab" && delta < -6) setShape("pill");
      if (state.current === "tab" && now - sectionAt > 400 && sectionLabel.current) {
        sectionAt = now;
        const text = sections.current?.current();
        if (text && text !== sectionLabel.current.textContent) {
          sectionLabel.current.textContent = text;
          fitGlass(true);
        }
      }
      lastY = y;
      lastT = now;
    });
    const cancel = onMotion(() => void loadFlip());
    return () => {
      off();
      cancel();
    };
  }, [setShape, fitGlass]);

  // The sections of this page; watched again when the page or the window changes.
  useEffect(() => {
    const watcher = (sections.current ??= watchSections());
    watcher.watch();
    // Lazy sections arrive a moment after the page does.
    const later = window.setTimeout(watcher.watch, 1200);
    window.addEventListener("resize", watcher.watch);
    return () => {
      window.clearTimeout(later);
      window.removeEventListener("resize", watcher.watch);
      watcher.stop();
    };
  }, [pathname]);

  // A new page starts at the top: back to the hero shape at once.
  useLayoutEffect(() => {
    if (window.scrollY < 40 && state.current !== "hero") {
      state.current = "hero";
      if (header.current) header.current.dataset.state = "hero";
    }
    fitGlass(false);
  }, [pathname, fitGlass]);

  useEffect(() => {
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
    return followPointer(
      h,
      (x, y) => {
        g.style.setProperty("--sx", `${x}px`);
        g.style.setProperty("--sy", `${y}px`);
        g.dataset.lit = "";
      },
      { onLeave: () => delete g.dataset.lit },
    );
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
          <span className="glass__progress">
            <i ref={progress} />
          </span>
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
