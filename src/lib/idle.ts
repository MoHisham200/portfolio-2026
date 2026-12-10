/**
 * Run work that is not needed for the first paint once the browser is idle
 * (or after `timeout` ms at the latest). Returns a cancel function.
 * Used for the background loop, the custom cursor and below-the-fold text splits,
 * so hydration and the hero paint are not competing with them.
 */
export function onIdle(cb: () => void, timeout = 1200): () => void {
  if (typeof window === "undefined") return () => {};
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 200);
  return () => window.clearTimeout(id);
}

/**
 * Like onIdle, but only after the window `load` event: for work that should not
 * start until the page has painted and its resources are in.
 */
export function onSettled(cb: () => void, timeout = 2500): () => void {
  if (typeof window === "undefined") return () => {};
  let cancel = () => {};
  const go = () => {
    cancel = onIdle(cb, timeout);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    window.removeEventListener("load", go);
    cancel();
  };
}
