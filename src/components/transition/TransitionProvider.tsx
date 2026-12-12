import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { getMotion, prefersReducedMotion } from "@/lib/motion";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { setCovering } from "@/lib/page-events";

/**
 * - lift: page to page. The old page recedes, the next slides over it.
 * - back: the reverse, when going up a level.
 * - morph: lift, and the marked image travels into the new page.
 * - swipe: project to next project, sideways.
 * - fade: reduced motion. A short crossfade, nothing moves.
 */
export type TransitionKind = "lift" | "back" | "morph" | "swipe" | "fade";

type Options = { kind?: TransitionKind; shared?: Element | null };

type TransitionContextValue = { navigate: (href: string, options?: Options) => void };

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Sent when a same-page link changes only the query or names a filter (the Work platforms). */
export const SEARCH_EVENT = "mh:search";

const depth = (path: string) => (path === "/" ? 0 : path.split("/").length - 1);

/** Scroll to an element on this page and mark it briefly, so the eye lands there. */
export function jumpTo(hash: string): boolean {
  const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (!el) return false;
  scrollToTarget(el, prefersReducedMotion());
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  if (el.id === "main") return true; // the skip link: no wash over the whole page
  el.removeAttribute("data-flash");
  void el.offsetWidth; // restart the highlight if it is already running
  el.setAttribute("data-flash", "");
  window.setTimeout(() => el.removeAttribute("data-flash"), 1600);
  return true;
}

/**
 * Route transitions on the View Transitions API: the browser holds a picture of
 * the old page while the router renders the new one, and CSS (transitions.css)
 * moves the two. Under reduced motion every kind becomes a short crossfade (no
 * movement). Without browser support navigation is instant. Back/forward never
 * animates and returns to the remembered scroll.
 */
export default function TransitionProvider({ children }: { children: ReactNode }) {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const busy = useRef(false);
  const committed = useRef<(() => void) | null>(null);
  const destination = useRef("");
  const firstPath = useRef(true);
  // Scroll memory per path, for back/forward (the browser's own restoration fights
  // Lenis and the sticky layers, so it is switched to manual).
  const positions = useRef(new Map<string, number>());
  const currentPath = useRef(pathname);
  const popping = useRef(false);

  useEffect(() => {
    history.scrollRestoration = "manual";
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // Between the URL changing and the new path being recorded here, a scroll
        // (the layout settling) must not overwrite the page being left.
        if (popping.current || window.location.pathname !== currentPath.current) return;
        positions.current.set(currentPath.current, window.scrollY);
      });
    };
    const onPop = () => {
      popping.current = true;
    };
    // Plain in-page anchors (the skip link, section indexes).
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !jumpTo(link.hash)) return;
      e.preventDefault();
      history.replaceState(history.state, "", link.hash);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const navigate = useCallback(
    (href: string, { kind, shared }: Options = {}) => {
      const target = new URL(href, window.location.href);
      if (target.pathname === window.location.pathname) {
        if (target.search !== window.location.search) {
          history.replaceState(history.state, "", target);
          window.dispatchEvent(new Event(SEARCH_EVENT));
        }
        if (target.hash) {
          // A hash with no element names a filter (/work#salla): tell the page.
          if (!jumpTo(target.hash)) {
            history.replaceState(history.state, "", target);
            window.dispatchEvent(new Event(SEARCH_EVENT));
          }
        } else scrollToTarget(0);
        return;
      }
      if (busy.current) return;

      destination.current = target.hash;
      if (!document.startViewTransition) {
        void routerNavigate(href);
        return;
      }

      busy.current = true;
      setCovering(true);
      const html = document.documentElement;
      const reduced = prefersReducedMotion();
      const resolved: TransitionKind = reduced
        ? "fade"
        : (kind ?? (depth(target.pathname) < depth(window.location.pathname) ? "back" : "lift"));
      html.dataset.vt = resolved;
      if (!reduced) shared?.setAttribute("data-shared-source", "");

      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            committed.current = resolve;
            void routerNavigate(href);
          }),
      );
      // A route that takes too long (cold dev server, dead network) gets no animation.
      const bail = window.setTimeout(() => {
        if (!committed.current) return;
        transition.skipTransition();
        committed.current();
        committed.current = null;
      }, 3000);

      // Entrance animations on the new page start while its sheet is still arriving.
      transition.ready.then(() => window.setTimeout(() => setCovering(false), 360)).catch(() => {});
      transition.finished
        .catch(() => {})
        .finally(() => {
          window.clearTimeout(bail);
          shared?.removeAttribute("data-shared-source");
          delete html.dataset.vt;
          busy.current = false;
          setCovering(false);
        });
    },
    [routerNavigate],
  );

  // The new route is in the DOM: put it at the right scroll before it is shown.
  useLayoutEffect(() => {
    currentPath.current = pathname;
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const lenis = getLenis();
    const motion = getMotion();
    const settle = (y: number) => {
      lenis?.resize();
      motion?.ScrollTrigger.refresh();
      scrollToTarget(y, true);
      motion?.ScrollTrigger.update();
    };

    if (popping.current) {
      const raf = requestAnimationFrame(() => {
        settle(positions.current.get(pathname) ?? 0);
        popping.current = false;
      });
      return () => cancelAnimationFrame(raf);
    }

    settle(0);
    const hash = destination.current;
    destination.current = "";
    const done = committed.current;
    committed.current = null;
    done?.();
    if (hash) window.setTimeout(() => jumpTo(hash), done ? 500 : 50);
  }, [pathname]);

  return <TransitionContext.Provider value={{ navigate }}>{children}</TransitionContext.Provider>;
}
