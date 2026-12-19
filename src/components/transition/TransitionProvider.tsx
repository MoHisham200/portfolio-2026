import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PrefetchPageLinks, useBlocker, useLocation, useNavigate, type BlockerFunction } from "react-router";
import { prefersReducedMotion, REDUCED_MOTION_QUERY, refreshNow } from "@/lib/motion";
import { prefetchPage } from "@/lib/prefetch";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { setCovering } from "@/lib/page-events";
import { time } from "@/lib/motion-tokens";
import { createLetterbox, type Change } from "./letterbox";
import { finishEffect, runEffect } from "./effects";
import { hasOwnTransition, selectTransition } from "./select";

type Direction = "next" | "prev";
type TransitionContextValue = { navigate: (href: string, direction?: Direction) => void };

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Sent when a same-page link changes only the query or names a filter (the Work platforms). */
export const SEARCH_EVENT = "mh:search";

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
/** Two frames, so the new page has laid out and painted. rAF does not run in a hidden tab. */
const frames = () =>
  Promise.race([new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))), pause(250)]);

/** The new page is in the DOM: let it paint, its first pictures within the same beat. */
async function painted() {
  const first = [...document.querySelectorAll<HTMLImageElement>("#main img")].filter((img) => img.loading !== "lazy").slice(0, 4);
  await Promise.all([frames(), Promise.race([Promise.all(first.map((img) => img.decode().catch(() => {}))), pause(time.pageHold)])]);
}

/** The path as the command typed on the seam line, kept short: "cd /work", "cd /work/…". */
function seam(path: string) {
  const clean = path.replace(/\/$/, "") || "/";
  return clean.length <= 8 ? `cd ${clean}` : `cd /${clean.split("/")[1]}${clean.indexOf("/", 1) > 0 ? "/…" : ""}`;
}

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
 * Every route change goes through here: links, ⌘K, the menu, the assistant, the
 * arrow keys and, through a router blocker, back and forward. ./select.ts picks the
 * transition from the two routes: the letterbox (./letterbox.ts) unless a card can
 * expand into its project, shrink back into it, or one project can push the next
 * (./effects.ts). The new page opens at the top. Reduced motion: an instant change
 * with a short fade.
 */
export default function TransitionProvider({ children }: { children: ReactNode }) {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const currentPath = useRef(pathname);
  const committed = useRef<(() => void) | null>(null);
  const pending = useRef<string | null>(null);
  const box = useRef<ReturnType<typeof createLetterbox> | null>(null);
  const firstPath = useRef(true);
  /** Where Work was scrolled when it was left, so the way back lands on the same card. */
  const workScroll = useRef(0);
  /** Position of each history entry, to tell back from forward. */
  const entries = useRef(new Map<string, number>());
  const currentEntry = useRef(0);
  const lastPath = useRef(pathname);
  const location = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLElement>(null);
  const bottom = useRef<HTMLElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const dots = useRef<HTMLDivElement>(null);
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

  /**
   * Start the router moving with `go`, resolve once the new route is painted (or after
   * the timeout). `onCommit` runs when it is in the DOM, before the first paint.
   */
  const swap = useCallback(
    (path: string, go: () => void, onCommit?: () => void) =>
      new Promise<void>((resolve) => {
        const done = () => {
          window.clearTimeout(timer);
          onCommit?.();
          void painted().then(resolve);
        };
        const timer = window.setTimeout(() => {
          console.warn(`[transition] ${path} did not arrive within ${time.routeTimeout}ms; showing the page anyway`);
          if (committed.current === done) committed.current = null;
          resolve();
        }, time.routeTimeout);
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

  /** A route change from `currentPath`: pick its transition and run it. */
  const start = useCallback(
    (path: string, hash: string, go: () => void, direction: Direction) => {
      // One at a time: a new request ends a running effect where it was going. (The
      // letterbox takes new requests itself, under the same cover.)
      finishEffect();
      if (/^\/work\/?$/.test(currentPath.current)) workScroll.current = window.scrollY;
      const kind = box.current?.isActive() ? "letterbox" : selectTransition(currentPath.current, path);
      if (kind === "letterbox") return play(path, hash, go);
      pending.current = path;
      runEffect(kind, {
        to: path,
        dir: direction,
        restoreY: workScroll.current,
        swap: (onCommit) => swap(path, go, onCommit),
        onDone: () => {
          pending.current = null;
          setNext("");
          if (hash) jumpTo(hash);
        },
      });
    },
    [play, swap],
  );

  useEffect(() => {
    history.scrollRestoration = "manual";
    const letterbox = createLetterbox({
      root: root.current!,
      top: top.current!,
      bottom: bottom.current!,
      label: label.current!,
      dots: dots.current!,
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
      finishEffect();
      letterbox.cancel();
    };
  }, []);

  // A held back / forward: run its transition, then let it through.
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    const { pathname: path, hash, key } = blocker.location;
    void prefetchPage(path);
    const target = entries.current.get(key);
    // Not history.state: at this moment it may still name the entry being popped to.
    const direction = target !== undefined && target < currentEntry.current ? "prev" : "next";
    start(path, hash, () => {
      if (held.current.state === "blocked") held.current.proceed();
    }, direction);
  }, [blocker.state, blocker.location, start]);

  const navigate = useCallback(
    (href: string, direction: Direction = "next") => {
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
      finishEffect();
      if (prefersReducedMotion()) {
        void swap(target.pathname, go).then(() => {
          if (target.hash) jumpTo(target.hash);
        });
        return;
      }
      setNext(target.pathname);
      start(target.pathname, target.hash, go, direction);
    },
    [start, routerNavigate, swap],
  );

  // The new route is in the DOM: put it at the top, measured, before it is shown.
  useLayoutEffect(() => {
    currentEntry.current = history.state?.idx ?? 0;
    entries.current.set(location.key, currentEntry.current);
  }, [location.key]);

  useLayoutEffect(() => {
    currentPath.current = pathname;
    const from = lastPath.current;
    lastPath.current = pathname;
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
      const duration = hasOwnTransition(from, pathname) ? time.crossfade : time.pageFade;
      document.querySelector("[data-page-sheet]")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "linear" });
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
        <div ref={dots} className="letterbox__dots" />
        <span ref={label} className="letterbox__label" translate="no" />
      </div>
    </TransitionContext.Provider>
  );
}
