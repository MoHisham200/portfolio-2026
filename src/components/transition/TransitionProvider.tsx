import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { getMotion, loadMotion, prefersReducedMotion, type Motion } from "@/lib/motion";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { setCovering } from "@/lib/page-events";

/**
 * - lift: page to page. The page recedes into a sheet, the slatted panel rises over
 *   it carrying the destination's name, then lifts away as the new sheet rises.
 * - back: the same, mirrored (the panel falls in from above), going up a level.
 * - swipe: project to next project, the panel crosses sideways.
 * - morph: a project card's browser frame flies into the project hero (GSAP Flip).
 * - fade: reduced motion. A short crossfade, nothing moves.
 */
export type TransitionKind = "lift" | "back" | "morph" | "swipe" | "fade";

type Options = { kind?: TransitionKind; shared?: Element | null };

type TransitionContextValue = { navigate: (href: string, options?: Options) => void };

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Sent when a same-page link changes only the query or names a filter (the Work platforms). */
export const SEARCH_EVENT = "mh:search";

/** How many slats the panel is cut into. */
const SLATS = 6;
/** A route that takes longer than this to arrive is shown without waiting further. */
const COMMIT_TIMEOUT = 3000;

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
 * sheet rises. About 0.8s in all (0.36s cover, the swap, 0.4s reveal). Back/forward never animates and returns to the
 * remembered scroll. Reduced motion: a short crossfade.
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

  /** Navigate, and resolve once the new route is in the DOM (or after the timeout). */
  const swap = useCallback(
    (href: string) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => {
          committed.current = null;
          resolve();
        }, COMMIT_TIMEOUT);
        committed.current = () => {
          window.clearTimeout(timer);
          resolve();
        };
        void routerNavigate(href);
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

  const run = useCallback(
    async (href: string, kind: TransitionKind, shared: Element | null) => {
      const motion = getMotion() ?? (await loadMotion());
      const sheet = document.querySelector<HTMLElement>("[data-page-sheet]");
      const html = document.documentElement;
      html.dataset.transition = kind;
      getLenis()?.stop();
      setCovering(true);
      const finish = () => {
        delete html.dataset.transition;
        getLenis()?.start();
        busy.current = false;
        setCovering(false);
      };
      try {
        if (!sheet) await swap(href);
        else if (kind === "fade") await crossfade(motion, sheet, () => swap(href));
        else if (kind === "morph" && shared) await morph(motion, sheet, dim.current!, shared, () => swap(href));
        else await sweep(motion, sheet, dim.current!, panel.current!, label.current!, kind, nameFor(new URL(href, location.href).pathname), () => swap(href));
      } finally {
        finish();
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
    if (hash) window.setTimeout(() => jumpTo(hash), done ? 700 : 50);
    // Keyboard and screen-reader users start at the top of the new page, not on a
    // link that no longer exists.
    else if (done) document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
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

  // 1. The page recedes into a sheet while the slats sweep over it (~0.4s).
  await gsap
    .timeline({ defaults: { ease: "mh-in-out" } })
    .to(sheet, { scale: 0.94, clipPath: viewClip(sheet, radius), duration: 0.34 }, 0)
    .to(dim, { opacity: 0.6, duration: 0.34 }, 0)
    .to(slats, { xPercent: 0, yPercent: 0, duration: 0.26, stagger: { each: 0.016, from: order } }, 0.02)
    .to(label, { yPercent: 0, duration: 0.24, ease: "mh-out" }, 0.08)
    .then();

  // 2. Swap the route under the panel.
  await swap();
  gsap.set(dim, { opacity: 0 });
  gsap.set(sheet, {
    scale: 1,
    clipPath: `inset(0px 0px 0px 0px round ${radius}px)`,
    transformOrigin: "50% 0",
    y: sideways ? 0 : window.innerHeight * 0.1 * from,
    x: sideways ? window.innerWidth * 0.06 : 0,
  });

  // 3. The panel leaves the way it was going; the new sheet rises (~0.42s).
  const tl = gsap
    .timeline({ defaults: { ease: "mh-in-out" } })
    .to(label, { yPercent: -110 * from, duration: 0.2, ease: "power2.in" }, 0)
    .to(slats, { xPercent: sideways ? -101 : 0, yPercent: sideways ? 0 : -101 * from, duration: 0.3, stagger: { each: 0.016, from: order } }, 0.02)
    .to(sheet, { x: 0, y: 0, clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.38 }, 0.02)
    // Entrances on the new page start while it is still rising.
    .call(() => setCovering(false), [], 0.16);
  await tl.then();
  gsap.set(panel, { visibility: "hidden" });
  clearSheet(gsap, sheet);
}

/** morph: the card's frame flies into the project hero, the rest of the page fades. */
async function morph({ gsap }: Motion, sheet: HTMLElement, dim: HTMLElement, shared: Element, swap: () => Promise<void>) {
  const { Flip } = await import("gsap/Flip");
  gsap.registerPlugin(Flip);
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
  await gsap
    .timeline({ defaults: { ease: "mh-in-out" } })
    .to(sheet, { scale: 0.97, duration: 0.3 }, 0)
    .to(dim, { opacity: 1, duration: 0.3 }, 0)
    .then();

  await swap();
  gsap.set(sheet, { scale: 1, clearProps: "transformOrigin" });
  const target = document.querySelector<HTMLElement>("[data-shared-target]");
  if (target) {
    target.style.visibility = "hidden";
    await new Promise(requestAnimationFrame);
    const fit = Flip.fit(clone, target, { duration: 0.55, ease: "mh-in-out", scale: true }) as gsap.core.Tween | null;
    const tl = gsap.timeline().to(dim, { opacity: 0, duration: 0.4, ease: "mh-out" }, 0.12).call(() => setCovering(false), [], 0.15);
    await Promise.all([fit?.then(), tl.then()]);
    target.style.visibility = "";
  } else {
    await gsap.to(dim, { opacity: 0, duration: 0.3 }).then();
  }
  clone.remove();
  gsap.set(dim, { clearProps: "background,opacity" });
  clearSheet(gsap, sheet);
}

/** fade: reduced motion. Out, swap, in. Nothing moves. */
async function crossfade({ gsap }: Motion, sheet: HTMLElement, swap: () => Promise<void>) {
  await gsap.to(sheet, { opacity: 0, duration: 0.18, ease: "none" }).then();
  await swap();
  setCovering(false);
  await gsap.to(sheet, { opacity: 1, duration: 0.26, ease: "none" }).then();
  clearSheet(gsap, sheet);
}
