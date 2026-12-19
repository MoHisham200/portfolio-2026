/**
 * Changing platform from the rail: the chapter on screen folds out, the page jumps,
 * the chosen chapter's name comes up and its projects step in. About half a second
 * in all; transform, opacity and a clip on the name only.
 */
import { beginEffect } from "@/components/transition/effects";
import { ease, time } from "@/lib/motion-tokens";
import { scrollToTarget } from "@/lib/lenis";

const MOVING = 8;
const STEP = 25;
const ITEM = 80;

const items = (chapter: Element) =>
  [...chapter.querySelectorAll<HTMLElement>(".work-chapter__body li, .work-chapter__body > *:not(ul, ol)")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  });
const heading = (chapter: Element) => [...chapter.querySelectorAll(".work-chapter__mark, .work-chapter__title")];

const above = "translateY(-100%)";
const below = "translateY(100%)";
const shown = { transform: "none", clipPath: "inset(0 0 0 0)" };

export function swapChapter(from: HTMLElement | null, to: HTMLElement) {
  const list = to.parentElement!;
  // Held while chapters that were skipped get their real height.
  list.style.minHeight = `${list.offsetHeight}px`;
  const fx = beginEffect(() => {
    list.style.minHeight = "";
  });
  // From the real scroll position: while heights settle the browser moves it by itself,
  // and the smooth scroller's own count lags behind.
  const jump = () => scrollToTarget(window.scrollY + to.getBoundingClientRect().top - parseFloat(getComputedStyle(to).scrollMarginTop), true);
  const arrive = () => {
    jump();
    history.replaceState(history.state, "", `#${to.id}`);
    if (!to.hasAttribute("tabindex")) to.setAttribute("tabindex", "-1");
    to.focus({ preventScroll: true });
  };
  let arrived = false;
  // Cut short before the jump: still go where the visitor asked.
  fx.undo(() => !arrived && to.isConnected && arrive());
  fx.watch(time.chapter);

  const move = (els: Element[], keyframes: (i: number) => Keyframe[], duration: number, easing: string) =>
    els.map((el, i) => fx.animate(el, keyframes(i), { duration, easing, delay: Math.min(i, MOVING - 1) * STEP }));
  const done = (all: Animation[]) => Promise.allSettled(all.map((a) => a.finished));

  void (async () => {
    if (from && from !== to) {
      await done([
        ...move(
          items(from),
          (i) => [{ opacity: 1, transform: "none" }, { opacity: 0, transform: i < MOVING ? "translateY(-16px)" : "none" }],
          ITEM,
          "ease-in",
        ),
        ...heading(from).map((el) => fx.animate(el, [shown, { transform: above, clipPath: "inset(100% 0 0 0)" }], { duration: 200, easing: ease.cover })),
      ]);
    }
    if (fx.over()) return;
    arrive();
    arrived = true;
    // Cards that had been skipped get their real height once seen: aim again after that.
    to.style.opacity = "0";
    fx.undo(() => (to.style.opacity = ""));
    const frames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    for (let i = 0; i < 4; i++) {
      const before = to.getBoundingClientRect().top;
      await frames();
      if (fx.over()) return;
      // Nothing above moved, and this is not the first look: it has landed.
      if (i > 0 && Math.abs(to.getBoundingClientRect().top - before) < 1) break;
      jump();
    }
    to.style.opacity = "";
    const incoming = items(to);
    // The stylesheet's own fade for a fresh list would fight this one.
    to.querySelector(".work-chapter__body")?.getAnimations().forEach((a) => a.finish());
    await done([
      ...move(
        incoming,
        (i) => [{ opacity: 0, transform: i < MOVING ? "translateY(16px)" : "none" }, { opacity: 1, transform: "none" }],
        ITEM,
        ease.out,
      ),
      ...heading(to).map((el) => fx.animate(el, [{ transform: below, clipPath: "inset(0 0 100% 0)" }, shown], { duration: 220, easing: ease.out })),
    ]);
    fx.finish();
  })();
}
