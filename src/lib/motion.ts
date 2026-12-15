import { useLayoutEffect, type DependencyList, type RefObject } from "react";

import { getLenis } from "./lenis";

/**
 * Motion runtime: GSAP, ScrollTrigger, SplitText, CustomEase and Flip live in one
 * chunk (`./gsap`), kept out of the entry bundle but fetched EAGERLY: the request
 * starts as soon as this module is evaluated in the browser (before hydration ends),
 * so every ScrollTrigger, pin and scrub exists before the visitor can scroll in any
 * meaningful way. On a first visit the intro covers the page meanwhile.
 *
 * Components use `useMotion()` instead of `useGSAP()`. Setups that queue up before
 * the runtime arrives run in small slices (never one long task), and ONE refresh
 * (`refreshAll`) follows once they are all in.
 */

type GsapModule = typeof import("./gsap");
export type Motion = Pick<GsapModule, "gsap" | "ScrollTrigger" | "SplitText" | "Flip">;

/** Media query string for users who prefer reduced motion. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Matches devices with a precise pointer that can hover (mouse / trackpad). */
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Set by the head script on touch / small screens / Save-Data / slow connections. */
export function isLite(): boolean {
  return typeof document !== "undefined" && "lite" in document.documentElement.dataset;
}

let runtime: Motion | null = null;
let loading: Promise<Motion> | null = null;
const queue: Array<(m: Motion) => void> = [];

/** The runtime if it has arrived, else null (for event handlers). */
export function getMotion(): Motion | null {
  return runtime;
}

/** Load the runtime now (the intro, or an interaction that needs it). */
export function loadMotion(): Promise<Motion> {
  loading ??= import("./gsap").then((mod) => {
    runtime = { gsap: mod.gsap, ScrollTrigger: mod.ScrollTrigger, SplitText: mod.SplitText, Flip: mod.Flip };
    drain(runtime);
    return runtime;
  });
  return loading;
}

/** Run the queued setups, yielding to the browser every ~25ms. */
function drain(m: Motion) {
  const slice = () => {
    const start = performance.now();
    while (queue.length && performance.now() - start < 25) queue.shift()!(m);
    if (queue.length) setTimeout(slice, 0);
    else refreshAll();
  };
  slice();
}

/** Kept for callers: the runtime always loads eagerly now. */
export function scheduleMotion() {
  void loadMotion();
}

let refreshTimer = 0;

/**
 * The ONE place that re-measures the page: Lenis first (its limit), then every
 * ScrollTrigger. Debounced, so a burst of callers (fonts, images, route change)
 * costs a single refresh. Call it only after layout has settled.
 */
export function refreshAll(delay = 80) {
  if (!runtime) return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    getLenis()?.resize();
    runtime?.ScrollTrigger.refresh();
  }, delay);
}

/** Re-measure right now (a page just swapped in under a cover). */
export function refreshNow() {
  if (!runtime) return;
  window.clearTimeout(refreshTimer);
  getLenis()?.resize();
  runtime.ScrollTrigger.refresh();
}

/** Web fonts ready and the pictures above the fold decoded (or 600ms passed), then `refreshAll`. */
export function refreshWhenSettled() {
  const pictures = [...document.querySelectorAll<HTMLImageElement>("#main img")]
    .filter((img) => img.loading !== "lazy" && img.getBoundingClientRect().top < window.innerHeight * 1.5)
    .slice(0, 6)
    .map((img) => img.decode().catch(() => {}));
  const fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  void Promise.race([
    Promise.all([fonts, ...pictures]),
    new Promise((resolve) => window.setTimeout(resolve, 600)),
  ]).then(() => refreshAll(0));
}

if (typeof window !== "undefined") void loadMotion();

/**
 * Run `cb` with the runtime: synchronously when it is already loaded (so a page
 * mounted during a page transition is set up before its first paint), otherwise
 * once it arrives. Returns a cancel function.
 */
export function onMotion(cb: (m: Motion) => void): () => void {
  if (runtime) {
    cb(runtime);
    return () => {};
  }
  let live = true;
  const run = (m: Motion) => live && cb(m);
  queue.push(run);
  void loadMotion();
  return () => {
    live = false;
    const i = queue.indexOf(run);
    if (i >= 0) queue.splice(i, 1);
  };
}

/**
 * The deferred `useGSAP`: runs `setup` inside a gsap.context scoped to `scope`
 * once the runtime is there, and reverts everything it created on unmount or when
 * `deps` change. `setup` may return a cleanup function.
 */
export function useMotion(
  setup: (m: Motion) => void | (() => void),
  deps: DependencyList,
  scope?: RefObject<Element | null>,
) {
  useLayoutEffect(() => {
    let ctx: { revert: () => void } | null = null;
    const cancel = onMotion((m) => {
      ctx = m.gsap.context(() => setup(m), scope?.current ?? undefined);
    });
    return () => {
      cancel();
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** True when the element is (partly) on screen right now. */
export function inView(el: Element | null): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}
