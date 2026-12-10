import type Lenis from "lenis";

/**
 * Tiny global handle to the Lenis instance created by <SmoothScroll>.
 * null when reduced motion is on (native scroll) or before mount.
 */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function getLenis(): Lenis | null {
  return instance;
}

/** Scroll to a position/element with Lenis when available, natively otherwise. */
export function scrollToTarget(target: number | string | HTMLElement, immediate = false) {
  if (instance) {
    // A jump has to end any glide still running, or it drags the page back. Lenis
    // ignores a jump to where it thinks it already is, so reset it first.
    if (immediate && !instance.isStopped) {
      instance.stop();
      instance.start();
    }
    instance.scrollTo(target, { immediate, force: true });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: immediate ? "instant" : "smooth" });
  } else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: immediate ? "instant" : "smooth" });
  }
}

/** Lock / unlock page scroll (menus, intro). */
export function lockScroll(locked: boolean) {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
