/**
 * The page change: a cinematic letterbox. Two near-black bars close from the top and
 * bottom (starting on the click's own frame), the new page is built behind them, then
 * they open. A lime hairline marks each edge and the destination is typed on the
 * seam as a command. Web Animations only (transform and opacity), no per-frame script.
 * Timing: lib/motion-tokens.ts.
 */
import { ease, time } from "@/lib/motion-tokens";

export type Change = {
  /** Typed on the seam line, e.g. "cd /work". */
  label: string;
  /** Build the new page; resolves once it is in the DOM and painted. */
  swap: () => Promise<void>;
  /** The bars are starting to open on this change. */
  onReveal: () => void;
  /** The bars have left. */
  onDone: () => void;
};

export type Parts = {
  root: HTMLElement;
  top: HTMLElement;
  bottom: HTMLElement;
  label: HTMLElement;
  dots: HTMLElement;
};

/** The dot grid behind the label while the page is covered. */
const DOTS = 0.04;
/** The command starts typing as the bars near each other, one character at a time. */
const TYPE_FROM = 220;
const TYPE_STEP = 24;

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
// Safety net: if the browser holds back frames (hidden tab, overloaded device), timers
// still move the change along, so the visitor can never be left behind the cover.
const settled = (animations: Animation[], expected: number) =>
  Promise.race([Promise.allSettled(animations.map((a) => a.finished)), pause(expected + 400)]);

export function createLetterbox({ root, top, bottom, label, dots }: Parts) {
  const type = (text: string, from: number) => {
    label.replaceChildren(
      ...[...text].map((char, i) => {
        const span = document.createElement("span");
        span.textContent = char;
        span.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: from + i * TYPE_STEP, fill: "backwards" });
        return span;
      }),
    );
  };

  let run = 0;
  let active = false;
  let queued: Change | null = null; // the newest change that has not been built yet
  let interrupt: (() => void) | null = null; // set only while the cover is leaving
  let stageMotion: Animation[] = [];
  /** The page being left or arriving (main + footer). */
  const stage = () => document.querySelector<HTMLElement>("[data-page-sheet]");

  const move = (el: Element, keyframes: Keyframe[], duration: number, easing: string) =>
    el.animate(keyframes, { duration, easing, fill: "both" });

  const bars = [top, bottom];
  const away = (i: number) => `translateY(${i ? 101 : -101}%)`;
  const cover = () => {
    move(dots, [{ opacity: 0 }, { opacity: DOTS }], time.pageCover, "linear");
    move(label, [{ opacity: 0 }, { opacity: 1 }], time.pageCover, ease.cover);
    return bars.map((bar, i) => move(bar, [{ transform: away(i) }, { transform: "translateY(0)" }], time.pageCover, ease.cover));
  };
  const reveal = () => {
    move(dots, [{ opacity: DOTS }, { opacity: 0 }], time.pageReveal, "ease-out");
    move(label, [{ opacity: 1 }, { opacity: 0 }], time.pageReveal / 3, "linear");
    return bars.map((bar, i) => move(bar, [{ transform: "translateY(0)" }, { transform: away(i) }], time.pageReveal, ease.inOut));
  };

  const stop = () => {
    root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    stageMotion.forEach((a) => a.cancel());
    stageMotion = [];
    root.classList.remove("on", "busy");
  };

  /** The page being left steps back, starting from wherever it is now. */
  const stepBack = (duration: number) => {
    const target = stage();
    if (!target) return;
    // Read the current pose only mid-change: on a fresh click it is at rest, and asking
    // would restyle the whole page inside the click.
    const now = stageMotion.length ? getComputedStyle(target) : null;
    // A pinned hero is fixed to the screen: moving an ancestor would make it jump. Fade only.
    const still = !!target.querySelector("[data-pin-active]");
    const back = target.animate(
      [
        { transform: !still && now && now.transform !== "none" ? now.transform : "none", opacity: now?.opacity ?? 1 },
        { transform: still ? "none" : "translateY(-14px)", opacity: 0.5 },
      ],
      { duration, easing: ease.cover, fill: "forwards" },
    );
    stageMotion.forEach((a) => a.cancel());
    stageMotion = [back];
  };

  /** The new page settles into place as the bars open. */
  const settle = () => {
    const target = stage();
    if (!target) return;
    stageMotion.push(
      target.animate(
        [
          { transform: "translateY(18px)", opacity: 0.6 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: time.pageReveal + time.pageSettle, easing: ease.out },
      ),
    );
  };

  // One change from cover to reveal. Requests made meanwhile never restart it: before
  // the reveal they are built under the same cover; during the reveal the bars turn
  // round from where they are and close again.
  async function sequence() {
    const mine = run;
    root.classList.add("on", "busy");
    performance.mark("page-cover-start");
    stepBack(time.pageCover); // the old page steps back at the same moment
    await settled(cover(), time.pageCover);
    if (mine !== run) return;

    let latest: Change | null = null;
    while (queued) {
      while (queued) {
        latest = queued;
        queued = null;
        const built = performance.now();
        const building = latest.swap();
        stageMotion.forEach((a) => a.cancel());
        stageMotion = [];
        await building;
        await pause(Math.max(0, time.pageHold - (performance.now() - built)));
        if (mine !== run) return;
      }
      root.classList.remove("busy");
      const asked = new Promise<void>((resolve) => (interrupt = resolve));
      const leaving = reveal();
      settle();
      latest!.onReveal();
      await Promise.race([settled(leaving, time.pageReveal), asked]);
      interrupt = null;
      if (mine !== run) return;
      if (queued) {
        root.classList.add("busy");
        const back = Math.max(...leaving.map((a) => Math.min(Number(a.currentTime) || 0, time.pageReveal)));
        leaving.forEach((a) => a.reverse());
        move(dots, [{ opacity: getComputedStyle(dots).opacity }, { opacity: DOTS }], Math.max(back, 1), "linear");
        move(label, [{ opacity: getComputedStyle(label).opacity }, { opacity: 1 }], Math.max(back, 1), "linear");
        stepBack(Math.max(back, 1));
        await settled(leaving, back);
        if (mine !== run) return;
      }
    }
    performance.mark("page-reveal-end");
    active = false;
    stop();
    latest?.onDone();
  }

  return {
    play(change: Change) {
      queued = change;
      if (active) {
        type(change.label, 0);
        interrupt?.();
        return;
      }
      active = true;
      stop();
      type(change.label, TYPE_FROM);
      sequence().catch((error) => {
        // Never leave the visitor behind the cover.
        console.error("[transition] failed, revealing the page", error);
        active = false;
        stop();
        change.onDone();
      });
    },
    /** Drop the cover at once (reduced motion turned on, unmount). Returns what was still waiting. */
    cancel(): Change | null {
      const waiting = queued;
      run += 1;
      active = false;
      queued = null;
      interrupt = null;
      stop();
      return waiting;
    },
    isActive: () => active,
  };
}
