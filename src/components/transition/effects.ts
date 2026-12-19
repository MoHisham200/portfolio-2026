/**
 * The transitions that are not the letterbox: a card expanding into its project,
 * the way back into the card, and one project pushing the next one in. Web
 * Animations on transform and opacity only. Each has a watchdog, and only one can
 * run: finishEffect() ends it where it would have ended.
 */
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { time, ease } from "@/lib/motion-tokens";
import { caseFrame, cardFrame } from "./select";

export type EffectRun = {
  to: string;
  dir: "next" | "prev";
  /** Where Work was scrolled to when it was left. */
  restoreY: number;
  /** Change the route. `onCommit` runs as soon as the new page is in the DOM, before it is painted. */
  swap: (onCommit: () => void) => Promise<void>;
  onDone: () => void;
};

const WATCHDOG = 400;

let finishCurrent: (() => void) | null = null;

/** End whatever is running, instantly, leaving the page as if it had finished. */
export function finishEffect() {
  finishCurrent?.();
}

/** One running effect: what it has to undo, and the timer that ends it no matter what. */
export function beginEffect(done: () => void) {
  finishEffect();
  const html = document.documentElement;
  const undo: (() => void)[] = [];
  let over = false;
  let timer = 0;
  const finish = () => {
    if (over) return;
    over = true;
    window.clearTimeout(timer);
    for (let i = undo.length - 1; i >= 0; i--) undo[i]();
    finishCurrent = null;
    delete html.dataset.transition;
    getLenis()?.start();
    done();
  };
  finishCurrent = finish;
  html.dataset.transition = "";
  getLenis()?.stop();
  return {
    finish,
    over: () => over,
    /** Force the end this long from now (restarts the clock). */
    watch(ms: number) {
      window.clearTimeout(timer);
      timer = window.setTimeout(finish, ms + WATCHDOG);
    },
    animate(el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
      const a = el.animate(keyframes, { fill: "both", ...options });
      undo.push(() => a.cancel());
      return a;
    },
    /** Put something on the page for as long as the effect lasts. */
    add<T extends Element>(el: T) {
      document.body.appendChild(el);
      undo.push(() => el.remove());
      return el;
    },
    undo: (fn: () => void) => void undo.push(fn),
  };
}

type Session = ReturnType<typeof beginEffect>;

const sheet = () => document.querySelector<HTMLElement>("[data-page-sheet]")!;
const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const finished = (a: Animation) => a.finished.then(() => {}, () => {});
const frame = () => Promise.race([new Promise<void>((r) => requestAnimationFrame(() => r())), pause(60)]);
const decoded = (root: Element) =>
  Promise.race([Promise.all([...root.querySelectorAll("img")].slice(0, 2).map((i) => i.decode().catch(() => {}))), pause(250)]);

/** A fixed copy of a browser frame, exactly where the original is. */
function lift(source: HTMLElement) {
  const rect = source.getBoundingClientRect();
  const clone = source.cloneNode(true) as HTMLElement;
  clone.querySelector(".work-card__scroll")?.remove();
  clone.removeAttribute("data-expand-source");
  clone.removeAttribute("data-expand-target");
  clone.setAttribute("aria-hidden", "true");
  clone.inert = true;
  clone.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
  // The chrome is sized from its container, which the copy leaves behind: pin it.
  const bar = source.querySelector<HTMLElement>(".device-browser__bar");
  const copyBar = clone.querySelector<HTMLElement>(".device-browser__bar");
  if (bar && copyBar) copyBar.style.height = `${bar.offsetHeight}px`;
  Object.assign(clone.style, {
    position: "fixed",
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${source.offsetWidth}px`,
    height: `${source.offsetHeight}px`,
    margin: "0",
    zIndex: "30",
    borderRadius: getComputedStyle(source).borderRadius,
    transform: "none",
    transformOrigin: "0 0",
    pointerEvents: "none",
  });
  return { clone, rect };
}

/** The transform that lays a lifted copy over `target`. */
const onto = (from: DOMRect, target: DOMRect) =>
  `translate(${target.left - from.left}px, ${target.top - from.top}px) scale(${target.width / from.width})`;

async function fly(fx: Session, clone: HTMLElement, from: DOMRect, target: HTMLElement) {
  target.style.visibility = "hidden";
  fx.undo(() => (target.style.visibility = ""));
  // The new page's pictures are decoded while the copy still rests, not mid-flight.
  await decoded(target);
  if (fx.over()) return;
  fx.watch(time.expand + time.expandHandOff);
  const flight = fx.animate(clone, [{ transform: "none" }, { transform: onto(from, target.getBoundingClientRect()) }], {
    duration: time.expand,
    easing: ease.out,
  });
  await finished(flight);
  if (fx.over()) return;
  target.style.visibility = "";
  await finished(fx.animate(clone, [{ opacity: 1 }, { opacity: 0 }], { duration: time.expandHandOff, easing: "linear" }));
}

/** Work → project, and back: the desktop screenshot is the thing that travels. */
async function card(fx: Session, run: EffectRun, back: boolean) {
  const source = back ? caseFrame() : cardFrame(run.to);
  if (!source) return void (await run.swap(() => {}));
  const { clone, rect } = lift(source);
  fx.add(clone);
  source.style.visibility = "hidden";
  fx.undo(() => (source.style.visibility = ""));
  const old = sheet();
  const out = fx.animate(
    old,
    [
      { opacity: 1, transform: "none" },
      { opacity: back ? 0 : 0.4, transform: "translateY(12px)" },
    ],
    { duration: time.expandDim, easing: ease.out },
  );
  await finished(out);
  if (fx.over()) return;

  const from = window.location.pathname;
  let landed: Promise<void> = Promise.resolve();
  await run.swap(() => {
    // Keep the new page hidden until the flight has somewhere to land.
    out.cancel();
    if (fx.over()) return;
    const page = sheet();
    const hidden = fx.animate(page, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 });
    landed = (async () => {
      let target: HTMLElement | null;
      if (back) {
        scrollToTarget(run.restoreY, true);
        // Cards off screen are skipped until a frame has seen them: look again after one.
        await frame();
        await frame();
        target = cardFrame(from);
        target?.closest(".work-chapter__body")?.getAnimations().forEach((a) => a.finish());
        const r = target?.getBoundingClientRect();
        if (target && r && (r.bottom < 0 || r.top > window.innerHeight)) {
          target.scrollIntoView({ block: "center", behavior: "instant" });
          await frame();
        }
      } else {
        target = caseFrame();
      }
      if (fx.over()) return;
      hidden.cancel();
      fx.watch(time.expand + time.expandHandOff + 250);
      fx.animate(page, [{ opacity: 0 }, { opacity: 1 }], { duration: time.expand * 0.7, easing: "linear" });
      if (target) await fly(fx, clone, rect, target);
      else clone.remove(); // the list view has no frames: the page just fades in
    })();
  });
  await landed;
}

/** The page being left, as a still picture that can move while the new one arrives. */
function snapshot(page: HTMLElement) {
  const host = document.createElement("div");
  host.className = "deploy-old";
  host.setAttribute("aria-hidden", "true");
  host.inert = true;
  const still = document.createElement("div");
  still.className = "deploy-old__page";
  still.style.paddingTop = `${page.offsetTop}px`;
  page.childNodes.forEach((n) => still.appendChild(n.cloneNode(true)));
  still.querySelectorAll("[id], [data-scene], [data-expand-target]").forEach((el) => {
    el.removeAttribute("id");
    el.removeAttribute("data-scene");
    el.removeAttribute("data-expand-target");
  });
  host.appendChild(still);
  return host;
}

/** Project → project: the old one gives way while the new one comes in behind a lime line. */
async function deploy(fx: Session, run: EffectRun) {
  const forward = run.dir === "next";
  const y = window.scrollY;
  const host = fx.add(snapshot(sheet()));
  host.scrollTop = y;
  let landed: Promise<void> = Promise.resolve();
  await run.swap(() => {
    if (fx.over()) return;
    const page = sheet();
    page.style.zIndex = "31";
    fx.undo(() => (page.style.zIndex = ""));
    const line = document.createElement("i");
    line.className = "deploy-line";
    fx.add(line);
    const width = document.documentElement.clientWidth;
    const start = forward ? width : -width;
    const timing = { duration: time.deploy, easing: ease.out };
    fx.watch(time.deploy);
    fx.animate(host, [{ transform: "none", opacity: 1 }, { transform: `translateX(${forward ? -8 : 8}vw)`, opacity: 0.4 }], timing);
    // The line rides the incoming page's leading edge.
    fx.animate(line, [{ transform: `translateX(${forward ? width : 0}px)` }, { transform: `translateX(${forward ? 0 : width}px)` }], timing);
    landed = finished(fx.animate(page, [{ transform: `translateX(${start}px)` }, { transform: "translateX(0)" }], timing));
  });
  await landed;
}

export function runEffect(kind: "expand" | "shrink" | "deploy", run: EffectRun) {
  const fx = beginEffect(run.onDone);
  // Until the route commits, the router has its own timeout.
  fx.watch(time.routeTimeout + time.expand);
  const playing = kind === "deploy" ? deploy(fx, run) : card(fx, run, kind === "shrink");
  playing
    .catch((error) => console.error("[transition] effect failed, showing the page", error))
    .finally(fx.finish);
}
