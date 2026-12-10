"use client";

import { useLayoutEffect, type DependencyList, type RefObject } from "react";

/**
 * Deferred motion runtime. GSAP, ScrollTrigger, SplitText and CustomEase are NOT in
 * the first-load bundle: they arrive through one dynamic import (`./gsap`) after the
 * first paint, so the page renders, is readable and is styled before any animation
 * code is parsed.
 *
 * - First visit with the intro (desktop): loaded at once, the intro covers the page.
 * - Everywhere else: loaded when the browser is idle after `load` (or on the first
 *   scroll / touch / key, whichever comes first), with a timeout fallback.
 *
 * Components use `useMotion()` instead of `useGSAP()`. Setups that queue up before
 * the runtime arrives run in small slices (never one long task).
 */

type GsapModule = typeof import("./gsap");
export type Motion = Pick<GsapModule, "gsap" | "ScrollTrigger" | "SplitText">;

/** Media query string for users who prefer reduced motion. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Matches devices with a precise pointer that can hover (mouse / trackpad). */
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function hasFinePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia(FINE_POINTER_QUERY).matches;
}

/** Set by the head script on touch / small screens / Save-Data / slow connections. */
export function isLite(): boolean {
  return typeof document !== "undefined" && "lite" in document.documentElement.dataset;
}

let runtime: Motion | null = null;
let loading: Promise<Motion> | null = null;
let scheduled = false;
const queue: Array<(m: Motion) => void> = [];

/** The runtime if it has arrived, else null (for event handlers). */
export function getMotion(): Motion | null {
  return runtime;
}

/** Load the runtime now (the intro, or an interaction that needs it). */
export function loadMotion(): Promise<Motion> {
  loading ??= import("./gsap").then((mod) => {
    runtime = { gsap: mod.gsap, ScrollTrigger: mod.ScrollTrigger, SplitText: mod.SplitText };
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
    else m.ScrollTrigger.refresh();
  };
  slice();
}

/** Start loading after the first paint, once the browser is idle (or on first interaction). */
export function scheduleMotion() {
  if (scheduled || typeof window === "undefined") return;
  scheduled = true;
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  const events = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"] as const;
  const go = () => {
    events.forEach((e) => window.removeEventListener(e, go));
    loadMotion();
  };
  events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
  const idle = () =>
    w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 1200);
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}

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
  scheduleMotion();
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
