/**
 * THE ONE PLACE that picks a page transition from the two routes (and what is on
 * screen to carry it). Anything not listed here is the letterbox.
 */
export type Transition = "letterbox" | "expand" | "shrink" | "deploy";

const WORK = /^\/work\/?$/;
const CASE = /^\/work\/[^/]+\/?$/;

/** The card's browser frame on Work, and the desktop frame on a project page. */
export const cardFrame = (path: string) =>
  document.querySelector<HTMLElement>(`#main a[href="${path}"] [data-expand-source]`);
export const caseFrame = () => document.querySelector<HTMLElement>("#main [data-expand-target]");

const onScreen = (el: Element | null) => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};

export function selectTransition(from: string, to: string): Transition {
  if (WORK.test(from) && CASE.test(to) && onScreen(cardFrame(to))) return "expand";
  if (CASE.test(from) && WORK.test(to) && caseFrame()) return "shrink";
  if (CASE.test(from) && CASE.test(to) && from !== to) return "deploy";
  return "letterbox";
}

/** Route pairs with their own transition: their reduced-motion crossfade runs a little longer. */
export const hasOwnTransition = (from: string, to: string) =>
  (WORK.test(from) || CASE.test(from)) && (WORK.test(to) || CASE.test(to)) && (CASE.test(from) || CASE.test(to));
