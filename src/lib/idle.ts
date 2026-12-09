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
