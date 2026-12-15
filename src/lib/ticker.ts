import { onMotion } from "@/lib/motion";

/**
 * The site's ONE animation loop is gsap.ticker (it also drives Lenis). Anything that
 * draws every frame joins it here instead of starting its own rAF loop.
 *
 * - `fn(now, dt)`: `now` is performance.now(), `dt` the milliseconds since the last tick.
 * - Pass `el` and the loop only runs while that element is on screen (an
 *   IntersectionObserver with a 200px margin), and never while the tab is hidden.
 * - Inside a tick, do every DOM read before every DOM write.
 */
export function onFrame(fn: (now: number, dt: number) => void, el?: Element | null): () => void {
  let remove = () => {};
  let io: IntersectionObserver | null = null;
  const cancel = onMotion(({ gsap }) => {
    let visible = !el; // with an element, wait for the observer's first answer
    const tick = (_time: number, dt: number) => {
      if (visible && !document.hidden) fn(performance.now(), dt);
    };
    if (el) {
      io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "200px 0px" });
      io.observe(el);
    }
    gsap.ticker.add(tick);
    remove = () => gsap.ticker.remove(tick);
  });
  return () => {
    cancel();
    remove();
    io?.disconnect();
  };
}

/**
 * Pointer-follow without a loop of its own: pointermove only stores the position; the
 * next gsap tick (and only when something moved) reads the box once, then applies.
 * `apply(x, y)` gets the pointer position relative to `el`. Returns a cleanup.
 */
export function followPointer(
  el: HTMLElement,
  apply: (x: number, y: number) => void,
  { onEnter, onLeave }: { onEnter?: () => void; onLeave?: () => void } = {},
): () => void {
  let dirty = false;
  let px = 0;
  let py = 0;
  let box: DOMRect | null = null;
  const move = (e: PointerEvent) => {
    px = e.clientX;
    py = e.clientY;
    dirty = true;
  };
  const enter = (e: PointerEvent) => {
    box = null;
    move(e);
    onEnter?.();
  };
  const leave = () => {
    dirty = false;
    onLeave?.();
  };
  const stale = () => (box = null); // the page moved under the pointer
  el.addEventListener("pointerenter", enter);
  el.addEventListener("pointermove", move, { passive: true });
  el.addEventListener("pointerleave", leave);
  window.addEventListener("scroll", stale, { passive: true });
  const stop = onFrame(() => {
    if (!dirty) return;
    dirty = false;
    box ??= el.getBoundingClientRect(); // read
    apply(px - box.left, py - box.top); // write
  }, el);
  return () => {
    el.removeEventListener("pointerenter", enter);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    window.removeEventListener("scroll", stale);
    stop();
  };
}
