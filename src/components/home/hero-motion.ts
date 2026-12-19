import type { RefObject } from "react";
import { FINE_POINTER_QUERY, useMotion, type Motion } from "@/lib/motion";
import { isCovered, onPageReady } from "@/lib/page-events";

/** The same queries the CSS uses (styles/hero.css). */
const HELD = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const STACKED = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";

/** The share of the hold the flight into the letter takes. */
const FLIGHT = 0.6;
/** Where the face sits in the portrait file, and where it starts on screen. */
const FACE = { x: 0.47, y: 0.17 };
const START = { x: 0.555, y: 0.34, scale: 1.34 };
/** "O" of "I BUILD STORES". */
const O_INDEX = 10;
/** The wide knockout's viewBox, as rendered (Hero.tsx). */
const WIDE_VIEW = "-50 -45 1100 500";
/* Not zero: the browser then draws every level up front, not mid-scroll (a 70ms frame each). */
const WAITING = "0";

export function useHeroMotion(root: RefObject<HTMLElement | null>) {
  useMotion(
    (motion) => {
      const el = root.current;
      if (!el) return;
      const mm = motion.gsap.matchMedia();
      mm.add(HELD, () => held(motion, el));
      mm.add(STACKED, () => stacked(motion, el));
      mm.add("(prefers-reduced-motion: no-preference)", () => enter(motion, el));
      return () => mm.revert();
    },
    [],
    root,
  );
}

/** Entrance, only while the preloader or a page transition still covers the page. Under 1.2s. */
function enter({ gsap }: Motion, el: HTMLElement) {
  if (!isCovered()) return;
  const all = (s: string) => el.querySelectorAll<HTMLElement>(s);
  const tl = gsap
    .timeline({ paused: true })
    .from(all(".hero__knock"), { scale: 1.07, autoAlpha: 0, duration: 1 }, 0)
    .from(all(".hero__figure-in"), { y: 40, autoAlpha: 0, duration: 0.9 }, 0.12)
    .from(all(".hero__path, .hero__stats, .hero__act > *"), { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.35);
  const off = onPageReady(() => tl.play());
  return () => off();
}

/** Phone and tablet: no hold. The letter window opens a little as it leaves. */
function stacked({ gsap }: Motion, el: HTMLElement) {
  const win = el.querySelector<HTMLElement>(".hero__window")!;
  gsap
    .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: win, start: "top 12%", end: "bottom top", scrub: 0.8 } })
    .to(el.querySelector(".hero__cut--tall"), { scale: 1.14 }, 0)
    .to(el.querySelector(".hero__peek"), { scale: 0.94, yPercent: 6 }, 0);
}

/**
 * Desktop: the stage is sticky (height from CSS) and one scrubbed timeline moves a
 * few large layers, transform and opacity only.
 *
 * The flight: scaling one bitmap of the headline 40x would turn it to mush, so the
 * knockout is drawn once per power of two (1x, 2x, 4x ...), each already zoomed
 * about the O through its viewBox. The scroll shows the one just below the current
 * zoom and scales it at most 2x: sharp all the way, nothing repainted per frame.
 */
function held({ gsap }: Motion, el: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const stage = q(".hero__stage");
  const knock = q(".hero__knock");
  const figure = q(".hero__figure");

  let levels: { node: HTMLElement; plug: SVGElement; k: number; mx: number; my: number }[] = [];
  const view = { end: 32, ax: 0, ay: 0, dx: 0, dy: 0 };
  const zoom = { p: 0 };
  let shown = -1;
  const template = q(".hero__level");

  const paint = () => {
    if (!levels.length) return;
    const s = Math.pow(view.end, zoom.p);
    let i = levels.length - 1;
    while (i > 0 && levels[i].k > s) i--;
    const level = levels[i];
    if (i !== shown) {
      if (levels[shown]) levels[shown].node.style.opacity = WAITING;
      level.node.style.opacity = "1";
      shown = i;
    }
    const x = view.dx * zoom.p - level.mx;
    const y = view.dy * zoom.p - level.my;
    // The counter of the O is plugged at rest and opens as the camera closes in.
    level.plug.style.opacity = String(1 - gsap.utils.clamp(0, 1, (zoom.p - 0.12) / 0.4));
    level.node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(s / level.k).toFixed(5)})`;
  };

  const clear = () => {
    levels.slice(1).forEach((l) => l.node.remove());
    levels = [];
    shown = -1;
    template.removeAttribute("style");
    template.querySelectorAll("svg").forEach((svg) => {
      svg.removeAttribute("style");
      svg.setAttribute("viewBox", WIDE_VIEW);
    });
  };

  const build = () => {
    clear();
    const text = template.querySelector<SVGTextElement>(".hero__measure text")!;
    const cell = text.getExtentOfChar(O_INDEX);
    const size = Number(text.getAttribute("font-size"));
    const world = { x: cell.x + cell.width / 2, y: Number(text.getAttribute("y")) - size * 0.355 };
    // The plug: an ellipse that covers the counter and stays inside the letter.
    for (const hole of el.querySelectorAll(".hero__counter")) {
      hole.setAttribute("cx", String(world.x));
      hole.setAttribute("cy", String(world.y));
      hole.setAttribute("rx", String(cell.width * 0.34));
      hole.setAttribute("ry", String(size * 0.29));
    }
    const [x, y, w, h] = WIDE_VIEW.split(" ").map(Number);
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const m = Math.min(W / w, H / h);
    view.ax = (W - w * m) / 2 + (world.x - x) * m;
    view.ay = (H - h * m) / 2 + (world.y - y) * m;
    view.dx = W / 2 - view.ax;
    view.dy = H / 2 - view.ay;
    // Far enough that the counter (about 0.42 of the letter cell each way) holds the screen.
    view.end = 1.45 * Math.max(W / (cell.width * 0.42 * m), H / (size * 0.42 * m));
    for (let k = 1; k <= view.end; k *= 2) {
      const p = Math.log(k) / Math.log(view.end);
      const mx = view.dx * p;
      const my = view.dy * p;
      const node = k === 1 ? template : (template.cloneNode(true) as HTMLElement);
      const box = `${world.x - (world.x - x) / k - mx / (m * k)} ${world.y - (world.y - y) / k - my / (m * k)} ${w / k} ${h / k}`;
      node.querySelectorAll("svg").forEach((svg) => svg.setAttribute("viewBox", box));
      node.style.transformOrigin = `${view.ax + mx}px ${view.ay + my}px`;
      node.style.opacity = WAITING;
      if (k > 1) {
        knock.append(node);
      }
      levels.push({ node, plug: node.querySelector<SVGElement>(".hero__plug")!, k, mx, my });
    }
    paint();
  };

  /* The portrait starts large and centred, its face behind the first line. */
  const from = {
    x: () => stage.clientWidth * START.x - (figure.offsetLeft + figure.offsetWidth * FACE.x),
    y: () => stage.clientHeight * START.y - (figure.offsetTop + figure.offsetHeight * FACE.y),
  };

  build();

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.8,
      refreshPriority: 1,
      invalidateOnRefresh: true,
      onRefreshInit: build,
      onToggle: (self) => stage.toggleAttribute("data-live", self.isActive),
      onRefresh: (self) => stage.toggleAttribute("data-live", self.isActive),
    },
  });

  tl.to(el.querySelectorAll(".hero__path, .hero__stats, .hero__caretbox.hero__cut--wide"), { autoAlpha: 0, duration: 0.08 }, 0)
    .fromTo(zoom, { p: 0 }, { p: 1, duration: FLIGHT, ease: "sine.inOut", onUpdate: paint }, 0)
    .to(knock, { autoAlpha: 0, duration: 0.1 }, FLIGHT - 0.1)
    .fromTo(
      figure,
      { x: from.x, y: from.y, scale: START.scale },
      { x: 0, y: 0, scale: 1, duration: 0.64, ease: "power2.inOut" },
      0.04,
    )
    .fromTo(q(".hero__veil"), { opacity: 1 }, { opacity: 0, duration: 0.4 }, 0.12)
    .fromTo(q(".hero__light"), { opacity: 1 }, { opacity: 0, duration: 0.42 }, 0.18)
    .fromTo(q(".hero__name"), { autoAlpha: 0, x: -48 }, { autoAlpha: 1, x: 0, duration: 0.18, ease: "power2.out" }, 0.58)
    .fromTo(q(".hero__role"), { autoAlpha: 0, x: -32 }, { autoAlpha: 1, x: 0, duration: 0.18, ease: "power2.out" }, 0.63)
    .fromTo(q(".hero__platforms"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.18, ease: "power2.out" }, 0.68)
    // A still beat before the stage lets go.
    .set({}, {}, 1);

  /* Pointer: a small parallax on the portrait and the glyphs, nothing else. */
  let off = () => {};
  if (window.matchMedia(FINE_POINTER_QUERY).matches) {
    const layers = [
      { node: q(".hero__figure-pointer"), depth: 10 },
      { node: q(".hero__glyphs pre"), depth: -18 },
    ].map(({ node, depth }) => ({
      depth,
      x: gsap.quickTo(node, "x", { duration: 0.9, ease: "power3.out" }),
      y: gsap.quickTo(node, "y", { duration: 0.9, ease: "power3.out" }),
    }));
    const move = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      layers.forEach((l) => {
        l.x(nx * l.depth);
        l.y(ny * l.depth * 0.6);
      });
    };
    stage.addEventListener("pointermove", move, { passive: true });
    off = () => stage.removeEventListener("pointermove", move);
  }

  return () => {
    off();
    clear();
    stage.removeAttribute("data-live");
  };
}
