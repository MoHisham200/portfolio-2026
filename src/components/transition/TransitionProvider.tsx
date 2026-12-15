import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PrefetchPageLinks, useLocation, useNavigate } from "react-router";
import { getMotion, loadMotion, prefersReducedMotion, refreshNow, type Motion } from "@/lib/motion";
import { prefetchPage } from "@/lib/prefetch";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { setCovering } from "@/lib/page-events";
import { onScrollEnd } from "@/lib/scroll";

/**
 * - lift: page to page. The page recedes into a sheet, the slatted panel rises over
 *   it carrying the destination's name, then lifts away as the new sheet rises.
 * - back: the same, mirrored (the panel falls in from above), going up a level.
 * - swipe: project to next project, the panel crosses sideways.
 * - morph: a project card's browser frame flies into the project hero (GSAP Flip).
 * - fade: reduced motion. A short crossfade, nothing moves.
 */
export type TransitionKind = "lift" | "back" | "morph" | "swipe" | "fade";

type Phase = "idle" | "covering" | "swapping" | "revealing";

type Options = { kind?: TransitionKind; shared?: Element | null };

type TransitionContextValue = { navigate: (href: string, options?: Options) => void };

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Sent when a same-page link changes only the query or names a filter (the Work platforms). */
export const SEARCH_EVENT = "mh:search";

/** How many slats the panel is cut into. */
const SLATS = 6;
/** A route that takes longer than this to arrive is shown without waiting further. */
const COMMIT_TIMEOUT = 2500;
/** No single phase (cover, swap, reveal) may hold the cover longer than this. */
const WATCHDOG = 2500;

/** The longest the reveal waits for the new page's first pictures. */
const PICTURE_TIMEOUT = 700;

/** Wait for `p`, but never longer than `ms`: past it, say why and carry on. */
async function within<T>(p: PromiseLike<T>, ms: number, label: string): Promise<T | undefined> {
  let timer = 0;
  const late = new Promise<undefined>((resolve) => {
    timer = window.setTimeout(() => {
      console.warn(`[transition] ${label} took more than ${ms}ms; revealing the page anyway`);
      resolve(undefined);
    }, ms);
  });
  try {
    return await Promise.race([p, late]);
  } finally {
    window.clearTimeout(timer);
  }
}

/** Play a timeline to its end, and if it overruns, jump it there: the end state is always reached. */
async function play(tl: gsap.core.Animation, label: string) {
  await within(tl.then(), WATCHDOG, label);
  if (tl.progress() < 1) tl.progress(1);
}

/** The new page is in the DOM: give it two frames to lay out and its first pictures a moment to decode. */
async function painted() {
  // rAF does not run in a hidden tab: never wait on it for more than a moment.
  const frame = () => new Promise((resolve) => {
    requestAnimationFrame(resolve);
    window.setTimeout(resolve, 120);
  });
  await frame();
  const first = [...document.querySelectorAll<HTMLImageElement>("#main img")]
    .filter((img) => img.loading !== "lazy")
    .slice(0, 4);
  await Promise.race([
    Promise.all(first.map((img) => img.decode().catch(() => {}))),
    new Promise((resolve) => window.setTimeout(resolve, PICTURE_TIMEOUT)),
  ]);
  await frame();
  // Everything the new page measures is measured now, under the cover, once.
  refreshNow();
}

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

type Props = {
  children: ReactNode;
  /** Project names by slug, for the panel's destination label. */
  names: Record<string, string>;
};

/**
 * Route transitions, driven by GSAP (the View Transitions API is not used).
 * The page (main + footer) lives in one sheet, [data-page-sheet]. Leaving, the sheet
 * scales back into a rounded card and dims while the panel's slats sweep over it;
 * the router swaps the route under the panel; the panel lifts away and the new
 * sheet rises. About 1.2s in all (0.55s cover, the swap, 0.65s reveal). The next
 * page's chunks and first picture are fetched while the panel closes, and the
 * panel only opens once the new page has laid out. Back/forward never animates and
 * returns to the remembered scroll. Reduced motion: a short crossfade.
 */
export default function TransitionProvider({ children, names }: Props) {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const busy = useRef(false);
  const committed = useRef<(() => void) | null>(null);
  const destination = useRef("");
  const firstPath = useRef(true);
  const panel = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  // Scroll memory per path, for back/forward (the browser's own restoration fights
  // Lenis and the sticky layers, so it is switched to manual).
  const positions = useRef(new Map<string, number>());
  const currentPath = useRef(pathname);
  const popping = useRef(false);
  const [next, setNext] = useState("");

  useEffect(() => {
    history.scrollRestoration = "manual";
    // Between the URL changing and the new path being recorded here, a scroll
    // (the layout settling) must not overwrite the page being left.
    const offScroll = onScrollEnd(({ y }) => {
      if (popping.current || window.location.pathname !== currentPath.current) return;
      positions.current.set(currentPath.current, y);
    });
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
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick);
    return () => {
      offScroll();
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick);
    };
  }, []);

  /** Navigate, and resolve once the new route is in the DOM (or after the timeout). */
  const swap = useCallback(
    (href: string) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => {
          console.warn(`[transition] ${href} did not arrive within ${COMMIT_TIMEOUT}ms; revealing the page anyway`);
          committed.current = null;
          resolve();
        }, COMMIT_TIMEOUT);
        committed.current = () => {
          window.clearTimeout(timer);
          void painted().then(resolve);
        };
        // Already there (the visitor went back to it meanwhile): no new render will come.
        if (new URL(href, location.href).pathname === currentPath.current) committed.current();
        else void routerNavigate(href);
      }),
    [routerNavigate],
  );

  const nameFor = useCallback(
    (path: string) => {
      if (path === "/") return "Home";
      const slug = path.match(/^\/work\/([^/]+)/)?.[1];
      if (slug) return names[slug] ?? "Work";
      const first = path.split("/")[1] ?? "";
      return first ? first[0].toUpperCase() + first.slice(1) : "Home";
    },
    [names],
  );

  /**
   * One transition, as a small state machine: idle -> covering -> swapping -> revealing
   * -> idle. `finish` is in a `finally`, so the cover ALWAYS lifts, whatever threw or
   * hung; each phase has its own watchdog (see `within` / `play`).
   */
  const run = useCallback(
    async (href: string, kind: TransitionKind, shared: Element | null) => {
      const html = document.documentElement;
      const sheet = document.querySelector<HTMLElement>("[data-page-sheet]");
      const dimmer = dim.current!;
      const cover = panel.current!;
      let motion: Motion | null = getMotion();
      const phase = (p: Phase) => {
        html.dataset.phase = p;
      };
      const finish = () => {
        cover.style.visibility = "hidden";
        dimmer.style.opacity = "";
        document.querySelectorAll(".page-clone").forEach((el) => el.remove());
        if (motion) {
          motion.gsap.killTweensOf([sheet, dimmer, label.current, ...cover.children]);
          if (sheet) clearSheet(motion.gsap, sheet);
          motion.gsap.set(dimmer, { clearProps: "background,opacity" });
        }
        setNext("");
        delete html.dataset.transition;
        delete html.dataset.phase;
        getLenis()?.start();
        busy.current = false;
        setCovering(false);
      };
      try {
        html.dataset.transition = kind;
        phase("covering");
        getLenis()?.stop();
        setCovering(true);
        motion = motion ?? (await within(loadMotion(), WATCHDOG, "motion runtime")) ?? null;
        if (!motion) {
          await swap(href);
          return;
        }
        // Nothing from an earlier transition may still be moving.
        motion.gsap.killTweensOf([sheet, dimmer, label.current, ...cover.children]);
        document.querySelectorAll(".page-clone").forEach((el) => el.remove());
        const swapping = () => {
          phase("swapping");
          return swap(href);
        };
        if (!sheet) await swapping();
        else if (kind === "fade") await crossfade(motion, sheet, swapping, phase);
        else if (kind === "morph" && shared?.isConnected)
          await morph(motion, sheet, dimmer, shared, swapping, phase);
        else
          await sweep(motion, sheet, dimmer, cover, label.current!, kind === "morph" ? "lift" : kind, nameFor(new URL(href, location.href).pathname), swapping, phase);
      } catch (error) {
        console.error("[transition] failed, revealing the page", error);
      } finally {
        finish();
        // The new page starts at the top, measured, with Lenis running.
        const path = new URL(href, location.href).pathname;
        if (path === window.location.pathname && !popping.current) {
          refreshNow();
          scrollToTarget(0, true);
        }
      }
    },
    [swap, nameFor],
  );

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
      busy.current = true;
      destination.current = target.hash;
      setNext(target.pathname);
      void prefetchPage(target.pathname);
      const resolved: TransitionKind = prefersReducedMotion()
        ? "fade"
        : (kind ?? (depth(target.pathname) < depth(window.location.pathname) ? "back" : "lift"));
      void run(href, resolved, shared ?? null);
    },
    [run],
  );

  // The new route is in the DOM: put it at the right scroll before it is shown.
  useLayoutEffect(() => {
    currentPath.current = pathname;
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const settle = (y: number) => {
      refreshNow();
      scrollToTarget(y, true);
      getMotion()?.ScrollTrigger.update();
    };

    if (popping.current) {
      // Back or forward in the middle of a transition: let it finish instead of waiting out the timeout.
      committed.current?.();
      committed.current = null;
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
    if (hash) window.setTimeout(() => jumpTo(hash), done ? 700 : 50);
    // Keyboard and screen-reader users start at the top of the new page, not on a
    // link that no longer exists.
    else if (done) document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      {next && <PrefetchPageLinks page={next} />}
      <div ref={dim} className="page-dim" aria-hidden="true" />
      <div ref={panel} className="page-panel" aria-hidden="true">
        {Array.from({ length: SLATS }, (_, i) => (
          <span key={i} className="page-panel__slat" />
        ))}
        <span className="page-panel__label">
          <span ref={label} className="page-panel__name" />
        </span>
      </div>
    </TransitionContext.Provider>
  );
}

/* ------------------------------------------------------------------ */

/** The viewport, as a clip on the sheet: the part of a long page you can see. */
function viewClip(sheet: HTMLElement, radius: number) {
  const top = window.scrollY - sheet.offsetTop;
  const bottom = Math.max(0, sheet.offsetHeight - top - window.innerHeight);
  return `inset(${Math.max(0, top)}px 0px ${bottom}px 0px round ${radius}px)`;
}

function clearSheet(gsap: Motion["gsap"], sheet: HTMLElement) {
  gsap.set(sheet, { clearProps: "transform,transformOrigin,clipPath,opacity,willChange" });
}

/** lift / back / swipe: recede, the panel covers, swap, the panel leaves, the new sheet rises. */
async function sweep(
  { gsap }: Motion,
  sheet: HTMLElement,
  dim: HTMLElement,
  panel: HTMLElement,
  label: HTMLElement,
  kind: TransitionKind,
  name: string,
  swap: () => Promise<void>,
  phase: (p: Phase) => void,
) {
  const slats = panel.querySelectorAll<HTMLElement>(".page-panel__slat");
  const sideways = kind === "swipe";
  const from = kind === "back" ? -1 : 1; // back falls in from above
  label.textContent = name;
  const radius = Math.min(28, window.innerWidth * 0.04);

  const order = sideways || from < 0 ? "end" : "start";
  gsap.set(panel, { visibility: "visible" });
  gsap.set(slats, sideways ? { xPercent: 101, yPercent: 0 } : { yPercent: 101 * from, xPercent: 0 });
  gsap.set(label, { yPercent: 110 * from });
  gsap.set(sheet, {
    willChange: "transform",
    transformOrigin: `50% ${window.scrollY - sheet.offsetTop + window.innerHeight / 2}px`,
    clipPath: viewClip(sheet, 0),
  });

  // 1. The page recedes into a sheet while the slats sweep over it (~0.55s).
  await play(
    gsap
    .timeline({ defaults: { ease: "power2.inOut" } })
    .to(sheet, { scale: 0.94, clipPath: viewClip(sheet, radius), duration: 0.5 }, 0)
    .to(dim, { opacity: 0.6, duration: 0.5 }, 0)
    .to(slats, { xPercent: 0, yPercent: 0, duration: 0.42, stagger: { each: 0.024, from: order } }, 0.02)
    .to(label, { yPercent: 0, duration: 0.36, ease: "power3.out" }, 0.16),
    "cover",
  );

  // 2. Swap the route under the panel.
  await swap();
  phase("revealing");
  gsap.set(dim, { opacity: 0 });
  gsap.set(sheet, {
    scale: 1,
    clipPath: `inset(0px 0px 0px 0px round ${radius}px)`,
    transformOrigin: "50% 0",
    y: sideways ? 0 : window.innerHeight * 0.1 * from,
    x: sideways ? window.innerWidth * 0.06 : 0,
  });

  // 3. The panel leaves the way it was going; the new sheet rises (~0.65s).
  const tl = gsap
    .timeline({ defaults: { ease: "power2.inOut" } })
    .to(label, { yPercent: -110 * from, duration: 0.3, ease: "power2.in" }, 0)
    .to(slats, { xPercent: sideways ? -101 : 0, yPercent: sideways ? 0 : -101 * from, duration: 0.5, stagger: { each: 0.024, from: order } }, 0.04)
    .to(sheet, { x: 0, y: 0, clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.6, ease: "power3.out" }, 0.06)
    // Entrances on the new page start while it is still rising.
    .call(() => setCovering(false), [], 0.26);
  await play(tl, "reveal");
  gsap.set(panel, { visibility: "hidden" });
  clearSheet(gsap, sheet);
}

/**
 * morph: the card's frame flies into the project hero, the rest of the page fades.
 * No target on the new page (or none after it arrived)? The copy fades out with the
 * cover instead: never a half-morph.
 */
async function morph(
  { gsap, Flip }: Motion,
  sheet: HTMLElement,
  dim: HTMLElement,
  shared: Element,
  swap: () => Promise<void>,
  phase: (p: Phase) => void,
) {
  const source = shared as HTMLElement;
  const box = source.getBoundingClientRect();
  // A stand-in above everything, where the card's frame is: the card itself leaves
  // with its page, so the travelling picture is a copy.
  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-shared");
  clone.classList.add("page-clone");
  Object.assign(clone.style, {
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  });
  document.body.append(clone);
  source.style.visibility = "hidden";

  gsap.set(dim, { background: "var(--bg)" });
  gsap.set(sheet, { transformOrigin: `50% ${window.scrollY - sheet.offsetTop + window.innerHeight / 2}px` });
  await play(
    gsap
      .timeline({ defaults: { ease: "mh-in-out" } })
      .to(sheet, { scale: 0.97, duration: 0.42 }, 0)
      .to(dim, { opacity: 1, duration: 0.42 }, 0),
    "cover",
  );

  await swap();
  phase("revealing");
  gsap.set(sheet, { scale: 1, clearProps: "transformOrigin" });
  const target = document.querySelector<HTMLElement>("[data-shared-target]");
  try {
    if (target && clone.isConnected) {
      target.style.visibility = "hidden";
      await within(new Promise(requestAnimationFrame), 200, "frame");
      const fit = Flip.fit(clone, target, { duration: 0.75, ease: "power3.inOut", scale: true }) as gsap.core.Tween | null;
      const tl = gsap.timeline().to(dim, { opacity: 0, duration: 0.55, ease: "power2.out" }, 0.2).call(() => setCovering(false), [], 0.25);
      await Promise.all([fit ? play(fit, "flip") : undefined, play(tl, "reveal")]);
    } else {
      setCovering(false);
      await play(gsap.timeline().to(dim, { opacity: 0, duration: 0.35 }, 0).to(clone, { opacity: 0, duration: 0.35 }, 0), "reveal");
    }
  } finally {
    if (target) target.style.visibility = "";
    clone.remove();
    gsap.set(dim, { clearProps: "background,opacity" });
    clearSheet(gsap, sheet);
  }
}

/** fade: reduced motion. Out, swap, in. Nothing moves. */
async function crossfade({ gsap }: Motion, sheet: HTMLElement, swap: () => Promise<void>, phase: (p: Phase) => void) {
  await play(gsap.to(sheet, { opacity: 0, duration: 0.18, ease: "none" }), "cover");
  await swap();
  phase("revealing");
  setCovering(false);
  await play(gsap.to(sheet, { opacity: 1, duration: 0.26, ease: "none" }), "reveal");
  clearSheet(gsap, sheet);
}
