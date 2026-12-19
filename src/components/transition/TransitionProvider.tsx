import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PrefetchPageLinks, useBlocker, useLocation, useNavigate, type BlockerFunction } from "react-router";
import { prefersReducedMotion, REDUCED_MOTION_QUERY, refreshNow } from "@/lib/motion";
import { prefetchPage } from "@/lib/prefetch";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { setCovering } from "@/lib/page-events";
import { time } from "@/lib/motion-tokens";
import { createLetterbox, type Change } from "./letterbox";

type TransitionContextValue = { navigate: (href: string) => void };

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Sent when a same-page link changes only the query or names a filter (the Work platforms). */
export const SEARCH_EVENT = "mh:search";

/** A route that takes longer than this to arrive is shown without waiting further. */
const COMMIT_TIMEOUT = 2500;

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
/** Two frames, so the new page has laid out and painted. rAF does not run in a hidden tab. */
const frames = () =>
  Promise.race([new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))), pause(250)]);

/** The new page is in the DOM: let it paint, its first pictures within the same beat. */
async function painted() {
  const first = [...document.querySelectorAll<HTMLImageElement>("#main img")].filter((img) => img.loading !== "lazy").slice(0, 4);
  await Promise.all([frames(), Promise.race([Promise.all(first.map((img) => img.decode().catch(() => {}))), pause(time.pageHold)])]);
}

/** The path as it reads on the seam line. */
const seam = (path: string) => (path === "/" ? "~" : `~${path.replace(/\/$/, "")}`);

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
 * Every route change goes through the letterbox (./letterbox.ts): links, ⌘K, the
 * menu, the assistant, the arrow keys and, through a router blocker, back and
 * forward. The new page opens at the top. Reduced motion: an instant change with a
 * short fade.
 */
export default function TransitionProvider({ children }: { children: ReactNode }) {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const currentPath = useRef(pathname);
  const committed = useRef<(() => void) | null>(null);
  const pending = useRef<string | null>(null);
  const box = useRef<ReturnType<typeof createLetterbox> | null>(null);
  const firstPath = useRef(true);
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLElement>(null);
  const bottom = useRef<HTMLElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const [next, setNext] = useState("");

  // Back and forward are held until the bars have closed. Same-page entries (a hash) pass.
  const blocker = useBlocker(
    useCallback<BlockerFunction>(
      ({ historyAction, currentLocation, nextLocation }) =>
        historyAction === "POP" && currentLocation.pathname !== nextLocation.pathname && !prefersReducedMotion(),
      [],
    ),
  );
  const held = useRef(blocker);
  useLayoutEffect(() => {
    held.current = blocker;
  }, [blocker]);

  /** Start the router moving with `go`, resolve once the new route is painted (or after the timeout). */
  const swap = useCallback(
    (path: string, go: () => void) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => {
          console.warn(`[transition] ${path} did not arrive within ${COMMIT_TIMEOUT}ms; revealing the page anyway`);
          committed.current = null;
          resolve();
        }, COMMIT_TIMEOUT);
        const done = () => {
          window.clearTimeout(timer);
          void painted().then(resolve);
        };
        // Already there (the visitor came back to it meanwhile): no new render will come.
        if (path === currentPath.current) {
          go();
          done();
        } else {
          committed.current = done;
          go();
        }
      }),
    [],
  );

  const play = useCallback(
    (path: string, hash: string, go: () => void) => {
      const html = document.documentElement;
      pending.current = path;
      html.dataset.transition = "";
      getLenis()?.stop();
      setCovering(true);
      const change: Change = {
        label: seam(path),
        swap: () => swap(path, go),
        onReveal: () => {
          getLenis()?.start();
          setCovering(false);
          if (hash) window.setTimeout(() => jumpTo(hash), time.pageReveal);
        },
        onDone: () => {
          pending.current = null;
          delete html.dataset.transition;
          setNext("");
          getLenis()?.start();
          setCovering(false);
        },
      };
      box.current?.play(change);
    },
    [swap],
  );

  useEffect(() => {
    history.scrollRestoration = "manual";
    const letterbox = createLetterbox({
      root: root.current!,
      top: top.current!,
      bottom: bottom.current!,
      label: label.current!,
      grain: grain.current!,
    });
    box.current = letterbox;
    // Reduced motion turned on mid-change: drop the cover, still arrive.
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const onReduced = () => {
      if (!reduced.matches || !letterbox.isActive()) return;
      const waiting = letterbox.cancel();
      void Promise.resolve(waiting?.swap()).then(() => waiting?.onReveal());
      pending.current = null;
      delete document.documentElement.dataset.transition;
      getLenis()?.start();
      setCovering(false);
    };
    // Plain in-page anchors (the skip link, section indexes).
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !jumpTo(link.hash)) return;
      e.preventDefault();
      history.replaceState(history.state, "", link.hash);
    };
    reduced.addEventListener("change", onReduced);
    document.addEventListener("click", onClick);
    return () => {
      reduced.removeEventListener("change", onReduced);
      document.removeEventListener("click", onClick);
      letterbox.cancel();
    };
  }, []);

  // A held back / forward: cover, then let it through.
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    const { pathname: path, hash } = blocker.location;
    void prefetchPage(path);
    play(path, hash, () => {
      if (held.current.state === "blocked") held.current.proceed();
    });
  }, [blocker.state, blocker.location, play]);

  const navigate = useCallback(
    (href: string) => {
      const target = new URL(href, window.location.href);
      const heading = pending.current ?? window.location.pathname;
      if (target.pathname === heading) {
        if (pending.current) return; // already on the way there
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
      void prefetchPage(target.pathname);
      const go = () => void routerNavigate(href);
      if (prefersReducedMotion()) {
        void swap(target.pathname, go).then(() => {
          if (target.hash) jumpTo(target.hash);
        });
        return;
      }
      setNext(target.pathname);
      play(target.pathname, target.hash, go);
    },
    [play, routerNavigate, swap],
  );

  // The new route is in the DOM: put it at the top, measured, before it is shown.
  useLayoutEffect(() => {
    currentPath.current = pathname;
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    refreshNow();
    scrollToTarget(0, true);
    // Keyboard and screen-reader users start at the top of the new page, not on a
    // link that no longer exists.
    document.getElementById("main")?.focus({ preventScroll: true });
    if (prefersReducedMotion()) {
      document.querySelector("[data-page-sheet]")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time.pageFade, easing: "linear" });
    }
    const done = committed.current;
    committed.current = null;
    done?.();
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      {next && <PrefetchPageLinks page={next} />}
      <div ref={root} className="letterbox" aria-hidden="true">
        <i ref={top} className="letterbox__bar letterbox__bar--top" />
        <i ref={bottom} className="letterbox__bar letterbox__bar--bottom" />
        <div ref={grain} className="letterbox__grain" />
        <span ref={label} className="letterbox__label" translate="no" />
      </div>
    </TransitionContext.Provider>
  );
}
