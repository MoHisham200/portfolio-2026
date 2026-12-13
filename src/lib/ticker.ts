import { onMotion } from "@/lib/motion";

/**
 * The site's one animation loop is gsap.ticker (it also drives Lenis). Anything
 * that draws every frame joins it here instead of starting its own rAF loop.
 * `now` is performance.now(); `dt` is milliseconds since the last tick.
 */
export function onFrame(fn: (now: number, dt: number) => void): () => void {
  let remove = () => {};
  const cancel = onMotion(({ gsap }) => {
    const tick = (_time: number, dt: number) => fn(performance.now(), dt);
    gsap.ticker.add(tick);
    remove = () => gsap.ticker.remove(tick);
  });
  return () => {
    cancel();
    remove();
  };
}
