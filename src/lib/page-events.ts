/**
 * Page readiness: the page is "ready" when the intro loader is gone and no
 * page transition is covering the screen. Entrance animations
 * (hero SplitText reveals) wait for this so they are never played unseen.
 */
let introDone = false;
let covering = false;
const listeners = new Set<() => void>();

function introFinished() {
  if (introDone) return true;
  if (typeof document === "undefined") return false;
  const d = document.documentElement.dataset;
  introDone = d.intro === "skip" || "introDone" in d;
  return introDone;
}

export function isPageReady() {
  return introFinished() && !covering;
}

/**
 * True while the intro or a page transition hides the page. Entrance animations are
 * set up ONLY in this state: the motion runtime loads after the first paint, so an
 * entrance set up on a page that is already showing would hide visible content and
 * play it in again (a flash). Uncovered, the content simply stays as rendered.
 */
export function isCovered() {
  return !isPageReady();
}

function emit() {
  if (!isPageReady()) return;
  listeners.forEach((fn) => fn());
}

/** Run cb once the page is ready (immediately if it already is). Returns an unsubscribe. */
export function onPageReady(cb: () => void): () => void {
  if (isPageReady()) {
    cb();
    return () => {};
  }
  const fn = () => {
    listeners.delete(fn);
    cb();
  };
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function markIntroDone() {
  introDone = true;
  // A separate flag: data-intro keeps the mode ("play" / "short"), which the CSS of
  // a loader that is still fading out depends on.
  document.documentElement.dataset.introDone = "";
  emit();
}

export function setCovering(value: boolean) {
  covering = value;
  emit();
}

/** Ask the header to open the command palette; `projects` limits it to the work. */
export const PALETTE_EVENT = "mh:palette";
export type PaletteScope = "all" | "projects";
export function openPalette(scope: PaletteScope = "all") {
  window.dispatchEvent(new CustomEvent<PaletteScope>(PALETTE_EVENT, { detail: scope }));
}
