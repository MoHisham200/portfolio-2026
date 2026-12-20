import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { isScrolling } from "@/lib/scroll";
import { onFrame } from "@/lib/ticker";

/** Milliseconds per letter in the speech bubble. */
const PER_CHAR = 34;

const OPEN = /[aeiyاأإآعحهيى]/i;
const ROUND = /[ouوؤ]/i;

/** Which mouth a letter gets: wide for most vowels, round for o/u/و, closed between. */
const mouthFor = (c: string | undefined) => (!c ? "m" : ROUND.test(c) ? "o" : OPEN.test(c) ? "a" : "m");

/**
 * Types `line` into the bubble a letter at a time and moves his mouth with it: open
 * on vowels, round on o/u, closed on consonants and spaces, and back to the smile
 * when the line is done. On the shared ticker, so it pauses off-screen and in a
 * hidden tab. Reduced motion: the whole line at once, mouth still.
 */
export function useBubble(bubble: RefObject<HTMLElement | null>, walker: RefObject<HTMLElement | null>, line: string, ready: boolean) {
  useEffect(() => {
    const p = bubble.current;
    const w = walker.current;
    if (!p || !w || !line) return;
    return typeInto(p, w, line);
    // `ready`: the walker mounts after the saved choice is read.
  }, [bubble, walker, line, ready]);
}

function typeInto(p: HTMLElement, w: HTMLElement, line: string) {
  if (prefersReducedMotion()) {
    p.textContent = line;
    return;
  }
  p.textContent = "";
  let shown = 0;
  let clock = 0;
  let stop = () => {};
  stop = onFrame((_now, dt) => {
    if (isScrolling()) return; // typing waits for the page to rest
    clock += dt;
    const to = Math.min(line.length, Math.floor(clock / PER_CHAR));
    if (to === shown) return;
    shown = to;
    p.textContent = line.slice(0, shown);
    if (shown >= line.length) {
      w.removeAttribute("data-mouth");
      stop();
    } else w.dataset.mouth = mouthFor(line[shown - 1]);
  }, p);
  return () => {
    stop();
    w.removeAttribute("data-mouth");
  };
}
