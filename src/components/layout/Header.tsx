import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocation } from "react-router";
import Logo from "@/components/brand/Logo";
import Button from "@/components/ui/Button";
import { Search } from "@/components/icons/ui";
import TransitionLink from "@/components/transition/TransitionLink";
import { isActivePath, nav } from "@/lib/site";
import { onIdle } from "@/lib/idle";
import type { PaletteProject } from "./CommandPalette";

// Not part of the first load: each arrives when it is first wanted (or at idle).
// Both are only mounted after a user action or idle, so never in the prerendered HTML.
const MobileMenu = lazy(() => import("./MobileMenu"));
const CommandPalette = lazy(() => import("./CommandPalette"));

const noop = () => () => {};
const onClient = () => true;
const onServer = () => false;
const shortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K");

/**
 * A full bar at the top of the page that compacts into a floating glass pill once
 * scrolled, steps away on a fast scroll down and returns on any scroll up.
 * Left: the mark and where you are. Centre: the pages, with a lime rule that
 * slides to the current one. Right: search, availability, the one action.
 */
export default function Header({ projects }: { projects: PaletteProject[] }) {
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const keys = useSyncExternalStore(noop, shortcut, () => "⌘K");
  // When the intro loader plays, the header logo draws itself right after it.
  const [logoDelay] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.intro === "play" ? 1.9 : 0.15,
  );
  const toggleRef = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const rule = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame((now) => {
        const y = window.scrollY;
        const delta = y - lastY;
        const speed = delta / Math.max(16, now - lastT);
        setCompact(y > 120);
        if (y <= 120 || delta < -4) setHidden(false);
        else if (speed > 0.9) setHidden(true);
        lastY = y;
        lastT = now;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // The rule under the current page: measured, then moved with a transform.
  const placeRule = useCallback(() => {
    const bar = rule.current;
    if (!bar) return;
    const current = list.current?.querySelector<HTMLElement>('[aria-current="page"] span');
    if (!current || !current.offsetWidth) {
      bar.style.opacity = "0";
      return;
    }
    const from = current.getBoundingClientRect().left - list.current!.getBoundingClientRect().left;
    bar.style.opacity = "1";
    bar.style.transform = `translateX(${from}px) scaleX(${current.offsetWidth / 100})`;
  }, []);

  useLayoutEffect(() => {
    placeRule();
    window.addEventListener("resize", placeRule);
    document.fonts?.ready.then(placeRule);
    return () => window.removeEventListener("resize", placeRule);
  }, [pathname, placeRule]);

  const openPalette = useCallback(() => {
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
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
        className="site-header"
        data-compact={compact && !menuOpen ? "" : undefined}
        data-hidden={hidden && !menuOpen ? "" : undefined}
        data-menu={menuOpen ? "" : undefined}
        onFocusCapture={() => setHidden(false)}
      >
        <div className="header-shell">
          <div className="flex min-w-0 items-center gap-4">
            <TransitionLink href="/" aria-label="Mohamed Hisham, home" className="-m-2 flex min-h-11 shrink-0 items-center rounded-lg p-2">
              <Logo className="h-7 w-auto" delay={logoDelay} />
            </TransitionLink>
            <p className="min-w-0 truncate font-mono text-xs text-subtle md:hidden lg:block" title={crumb}>
              <span className="sr-only">You are at </span>
              {crumb}
            </p>
          </div>

          <nav aria-label="Main" className="hidden md:block">
            <ul ref={list} className="relative flex items-center">
              {nav.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <TransitionLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded-full px-3 text-sm transition-colors duration-200 lg:px-4 ${
                        active ? "text-text" : "text-muted hover:text-text"
                      }`}
                    >
                      <span data-scramble>{item.label}</span>
                    </TransitionLink>
                  </li>
                );
              })}
              <li aria-hidden="true" className="pointer-events-none">
                <span ref={rule} className="header-rule" />
              </li>
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-2 lg:gap-3">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Search pages and projects"
              aria-keyshortcuts="Control+K Meta+K"
              className="flex size-11 items-center justify-center gap-2 rounded-full font-mono text-xs text-muted transition-colors duration-200 hover:text-text md:h-9 md:w-auto md:px-3 md:shadow-[inset_0_0_0_1px_var(--line-strong)]"
            >
              <Search className="size-4" />
              <kbd className="hidden font-mono md:inline">{keys}</kbd>
            </button>
            <p className="hidden items-center gap-2 text-sm whitespace-nowrap text-muted min-[1360px]:flex">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              Available for projects
            </p>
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
        {menuMounted && <MobileMenu open={menuOpen} onClose={closeMenu} onSearch={openPalette} toggleRef={toggleRef} />}
        {paletteMounted && <CommandPalette open={paletteOpen} onClose={closePalette} projects={projects} />}
      </Suspense>
    </>
  );
}
