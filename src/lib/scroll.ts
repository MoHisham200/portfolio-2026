/**
 * One passive scroll listener for the whole site. The page's scrollable length is
 * measured when the layout changes, never inside the scroll handler, so scrolling
 * forces no reflow. While the page is moving, #main gets [data-scrolling], so hover effects
 * do not fire on everything that passes under a resting pointer.
 */
export type ScrollState = { y: number; max: number; vh: number };
type Fn = (s: ScrollState) => void;

const state: ScrollState = { y: 0, max: 0, vh: 0 };
const moving = new Set<Fn>();
const settled = new Set<Fn>();
let started = false;
let timer = 0;
let active = false;

const measure = () => {
  state.vh = window.innerHeight;
  state.max = Math.max(0, document.body.scrollHeight - state.vh);
  state.y = window.scrollY;
};

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  measure();
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener("resize", measure);
  const stop = () => {
    active = false;
    document.getElementById("main")?.removeAttribute("data-scrolling");
    settled.forEach((fn) => fn(state));
  };
  window.addEventListener(
    "scroll",
    () => {
      state.y = window.scrollY;
      if (!active) document.getElementById("main")?.setAttribute("data-scrolling", "");
      active = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(stop, 140);
      moving.forEach((fn) => fn(state));
    },
    { passive: true },
  );
}

export const isScrolling = () => active;

let railOn = false;
/** The Home work rail is on screen (set by WorkRail). */
export const setRailOn = (on: boolean) => void (railOn = on);
/** The rail is on screen and the page is moving: everything behind it holds still. */
export const isRailMoving = () => railOn && active;

/** Run on every scroll event (already one per frame). Keep it to reads of `s`. */
export function onScroll(fn: Fn): () => void {
  start();
  moving.add(fn);
  fn(state);
  return () => void moving.delete(fn);
}

/** Run once the page has come to rest. */
export function onScrollEnd(fn: Fn): () => void {
  start();
  settled.add(fn);
  return () => void settled.delete(fn);
}
