/**
 * The engine under a moving strip: an endless loop that moves one set's width to the
 * left as a Web Animations transform, so the drift runs off the main thread. Script
 * only changes its speed (or seeks it, for a drag). Sizes are handed in by a
 * ResizeObserver, never read while scrolling. (radwa-portfolio's ribbon.js.)
 */
const LOOPS = 1000; // start far into the endless animation so it can also run backwards

export function createRibbon(track: HTMLElement, speed: number) {
  let drift: Animation | null = null;
  let width = 0;
  let period = 1;
  let rate = 0;

  /** Pixels into the current set. No layout is read. */
  const position = () => (drift ? ((Number(drift.currentTime ?? 0) % period) / period) * width : 0);
  const seek = (x: number) => {
    if (drift && width) drift.currentTime = period * LOOPS + ((((x % width) + width) % width) / width) * period;
  };

  return {
    position,
    seek,
    /** One set is `next` pixels wide: (re)build the loop, keeping the place. */
    size(next: number) {
      if (!next || next === width) return;
      const at = drift ? position() : 0;
      width = next;
      period = (width / speed) * 1000;
      drift?.cancel();
      drift = track.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(${-width}px, 0, 0)` }], {
        duration: period,
        iterations: Infinity,
        easing: "linear",
      });
      drift.pause();
      rate = 0;
      seek(at);
    },
    /** 1 drifts left at `speed`, -1 right, 0 holds. Small changes are not worth sending. */
    rate(next: number) {
      if (!drift) return;
      if (!next) {
        if (rate) drift.pause();
        rate = 0;
        return;
      }
      // Running backwards must never reach the very start of the animation.
      if (next < 0 && Number(drift.currentTime) < period * 10) drift.currentTime = Number(drift.currentTime) + period * LOOPS;
      if (!rate) {
        drift.playbackRate = next;
        drift.play();
      } else if (Math.abs(next - rate) > 0.015) drift.updatePlaybackRate(next);
      else return;
      rate = next;
    },
    destroy() {
      drift?.cancel();
      drift = null;
    },
  };
}
