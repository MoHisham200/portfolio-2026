/**
 * Fetch what the next page opens with before the visitor commits to it: its
 * prerendered HTML (for the hero picture) and the decoded hero image itself.
 * Called on hover / focus / touchstart of a link and again when a transition begins;
 * each path is fetched once. The route's JS/data is fetched by React Router
 * (`prefetch="intent"` on the link, `<PrefetchPageLinks>` while the panel closes).
 */
const seen = new Map<string, Promise<void>>();
/** Decoded pictures are kept referenced, or the browser drops the decode. */
const held: HTMLImageElement[] = [];

export function prefetchPage(href: string): Promise<void> {
  const path = new URL(href, location.href).pathname;
  if (path === location.pathname) return Promise.resolve();
  let job = seen.get(path);
  if (!job) {
    job = fetch(path)
      .then((r) => r.text())
      .then(async (html) => {
        const img = new DOMParser().parseFromString(html, "text/html").querySelector('#main img[fetchpriority="high"]');
        if (!img) return;
        const source = img.closest("picture")?.querySelector('source[type="image/avif"]');
        const next = new Image();
        next.sizes = source?.getAttribute("sizes") ?? img.getAttribute("sizes") ?? "";
        const set = source?.getAttribute("srcset") ?? img.getAttribute("srcset");
        if (set) next.srcset = set;
        else next.src = img.getAttribute("src") ?? "";
        held.push(next);
        if (held.length > 6) held.shift();
        await next.decode().catch(() => {});
      })
      .catch(() => {});
    seen.set(path, job);
  }
  return job;
}
