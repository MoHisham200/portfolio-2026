"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { loadMotion, prefersReducedMotion, type Motion } from "@/lib/motion";
import { lockScroll } from "@/lib/lenis";
import type { CardData } from "@/lib/work-card";
import Switcher, { type Option } from "./Switcher";

type Variant = "compile" | "slats" | "lift";
type Route = { name: "home" } | { name: "work" } | { name: "project"; index: number };

const options: Option<Variant>[] = [
  { id: "compile", letter: "A", name: "Compile", idea: "Square pixels sweep across while a build log prints the route being compiled, then clear onto the new page." },
  { id: "slats", letter: "B", name: "Slats", idea: "A shutter of thin vertical slats closes, the destination sets in display type, the slats open." },
  { id: "lift", letter: "C", name: "Layer lift", idea: "The page recedes into a sheet, the next one slides over it, and a project card grows into its page." },
];

const depth = { home: 0, work: 1, project: 2 } as const;
const SLATS = 14;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Square pixels fill left to right, then clear right to left. */
function sweep(canvas: HTMLCanvasElement, clearing: boolean, duration: number) {
  const ctx = canvas.getContext("2d")!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const size = w < 600 ? 22 : 30;
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  // stable per-cell jitter, so the edge is ragged like pixels, not a straight wipe
  const jitter = (c: number, r: number) => ((c * 73 + r * 151) % 97) / 97;
  const styles = getComputedStyle(document.documentElement);
  const ground = styles.getPropertyValue("--surface-1").trim();
  const accent = styles.getPropertyValue("--accent").trim();
  const speckle = styles.getPropertyValue("--surface-3").trim();

  return new Promise<void>((resolve) => {
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const front = t * (cols + 7);
      ctx.clearRect(0, 0, w, h);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const from = clearing ? cols - 1 - c : c;
          const age = front - from - jitter(c, r) * 6;
          const filled = clearing ? age < 0 : age >= 0;
          const edge = age >= 0 && age < 0.9;
          if (!filled && !edge) continue;
          ctx.fillStyle = edge ? accent : jitter(r, c) > 0.8 ? speckle : ground;
          ctx.fillRect(c * size, r * size, size + 0.5, size + 0.5);
        }
      }
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}

export default function TransitionLab({ cards }: { cards: CardData[] }) {
  const [variant, setVariant] = useState<Variant>("compile");
  const [view, setView] = useState<{ route: Route; from: Route | null }>({ route: { name: "home" }, from: null });
  const [full, setFull] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const slats = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);

  const path = useCallback(
    (r: Route) => (r.name === "home" ? "/" : r.name === "work" ? "/work" : `/work/${cards[r.index].slug}`),
    [cards],
  );
  const name = (r: Route) => (r.name === "home" ? "Home" : r.name === "work" ? "Work" : cards[r.index].name);

  useEffect(() => {
    if (!full) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  const compile = async (next: Route) => {
    const cv = canvas.current!;
    const out = log.current!;
    const started = performance.now();
    cv.style.visibility = out.style.visibility = "visible";
    out.textContent = `→ compiling ${path(next)}`;
    await sweep(cv, false, 340);
    flushSync(() => setView({ route: next, from: null }));
    out.textContent += `\n✓ done in ${Math.round(performance.now() - started)}ms`;
    await wait(260);
    out.style.visibility = "hidden";
    await sweep(cv, true, 340);
    cv.style.visibility = "hidden";
  };

  const shutter = async (next: Route, { gsap }: Motion) => {
    const wrap = slats.current!;
    const label = title.current!;
    const bars = wrap.querySelectorAll("i");
    wrap.style.visibility = "visible";
    label.textContent = name(next);
    gsap.set(label, { yPercent: 110 });
    await gsap.fromTo(
      bars,
      { scaleX: 0, transformOrigin: "0% 50%" },
      { scaleX: 1.02, duration: 0.42, ease: "mh-in-out", stagger: 0.018 },
    );
    flushSync(() => setView({ route: next, from: null }));
    await gsap.to(label, { yPercent: 0, duration: 0.45, ease: "mh-out" });
    await wait(180);
    gsap.to(label, { yPercent: -110, duration: 0.3, ease: "mh-in-out" });
    await gsap.to(bars, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.48, ease: "mh-in-out", stagger: 0.018 });
    wrap.style.visibility = "hidden";
  };

  const lift = async (prev: Route, next: Route, { gsap }: Motion, origin: Element | null) => {
    const box = stage.current!;
    const forward = depth[next.name] >= depth[prev.name];
    const base = box.getBoundingClientRect();
    const fromRect = origin?.getBoundingClientRect();

    flushSync(() => setView({ route: next, from: prev }));
    const under = box.querySelector<HTMLElement>('[data-layer="from"]')!;
    const over = box.querySelector<HTMLElement>('[data-layer="to"]')!;
    // Going back, the current sheet leaves downwards and the earlier one comes forward.
    const [receding, sheet] = forward ? [under, over] : [over, under];
    receding.style.zIndex = "1";
    sheet.style.zIndex = "2";
    sheet.dataset.sheet = receding.dataset.sheet = "true";

    // The card image becomes the project hero: a copy travels between the two boxes.
    const target = over.querySelector<HTMLElement>("[data-shared-target]");
    let ghost: HTMLElement | null = null;
    if (forward && origin && fromRect && target) {
      const to = target.getBoundingClientRect();
      ghost = origin.cloneNode(true) as HTMLElement;
      Object.assign(ghost.style, {
        position: "absolute",
        left: `${to.left - base.left}px`,
        top: `${to.top - base.top}px`,
        width: `${to.width}px`,
        height: `${to.height}px`,
        margin: "0",
        zIndex: "3",
        transformOrigin: "0 0",
      });
      box.appendChild(ghost);
      target.style.opacity = "0";
      gsap.fromTo(
        ghost,
        { x: fromRect.left - to.left, y: fromRect.top - to.top, scaleX: fromRect.width / to.width, scaleY: fromRect.height / to.height },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: "mh-in-out" },
      );
    }

    const tl = gsap.timeline();
    if (forward) {
      tl.to(receding, { scale: 0.9, yPercent: -3, opacity: 0.35, duration: 0.75, ease: "mh-in-out" }, 0).fromTo(
        sheet,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.8, ease: "mh-in-out" },
        0,
      );
    } else {
      tl.fromTo(
        receding,
        { scale: 0.9, yPercent: -3, opacity: 0.35 },
        { scale: 1, yPercent: 0, opacity: 1, duration: 0.75, ease: "mh-in-out" },
        0,
      ).fromTo(sheet, { yPercent: 0 }, { yPercent: 100, duration: 0.7, ease: "mh-in-out" }, 0);
    }
    await tl;
    ghost?.remove();
    if (target) target.style.opacity = "";
    flushSync(() => setView({ route: next, from: null }));
    gsap.set(box.querySelectorAll("[data-layer]"), { clearProps: "transform,opacity,zIndex" });
    box.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => delete el.dataset.sheet);
  };

  const go = async (next: Route, origin: Element | null = null) => {
    const prev = view.route;
    if (busy.current || path(prev) === path(next)) return;
    busy.current = true;
    try {
      if (prefersReducedMotion()) {
        setView({ route: next, from: null });
        stage.current?.animate([{ opacity: 0.4 }, { opacity: 1 }], 150);
        return;
      }
      const motion = await loadMotion();
      if (variant === "compile") await compile(next);
      else if (variant === "slats") await shutter(next, motion);
      else await lift(prev, next, motion, origin);
    } finally {
      busy.current = false;
    }
  };

  const page = (r: Route) => {
    if (r.name === "home")
      return (
        <div className="flex min-h-full flex-col justify-end gap-6 p-6 md:p-10">
          <p className="max-w-[12ch] font-display text-4xl font-bold">Stores that load fast and sell</p>
          <div className="flex gap-3">
            <button type="button" onClick={() => go({ name: "work" })} className="min-h-11 rounded-full bg-accent px-5 font-medium text-accent-ink">
              See the work
            </button>
          </div>
        </div>
      );
    if (r.name === "work")
      return (
        <div className="p-6 md:p-10">
          <p className="font-display text-3xl font-bold">Work</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {cards.map((c, i) => (
              <li key={c.slug}>
                <button
                  type="button"
                  onClick={(e) => go({ name: "project", index: i }, e.currentTarget.querySelector("[data-shared]"))}
                  className="w-full text-left"
                >
                  <span data-shared className="relative block aspect-[16/10] overflow-hidden rounded-md">
                    <Image src={c.thumbs.desktop} alt="" fill sizes="(min-width: 640px) 30vw, 90vw" quality={90} className="object-cover object-top" />
                  </span>
                  <span className="mt-2 block text-sm">{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      );
    const c = cards[r.index];
    return (
      <div className="min-h-full p-6 md:p-10" style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${c.accent} 28%, var(--bg)), var(--bg) 70%)` }}>
        <button type="button" onClick={() => go({ name: "work" })} className="min-h-11 font-mono text-sm text-muted">
          ← work
        </button>
        <span data-shared-target className="relative mt-3 block aspect-[16/10] w-full max-w-xl overflow-hidden rounded-md">
          <Image src={c.thumbs.desktop} alt="" fill sizes="(min-width: 768px) 36rem, 90vw" quality={90} className="object-cover object-top" />
        </span>
        <p className="mt-5 font-display text-3xl font-bold">{c.name}</p>
        <p className="mt-1 text-muted">{c.industry}</p>
      </div>
    );
  };

  const layers = view.from
    ? ([
        { key: path(view.from), route: view.from, layer: "from" },
        { key: path(view.route), route: view.route, layer: "to" },
      ] as const)
    : ([{ key: path(view.route), route: view.route, layer: "to" }] as const);

  return (
    <section id="transition" aria-labelledby="transition-title" className="scroll-mt-6 border-t border-line py-12">
      <h2 id="transition-title" className="mb-5 text-3xl">
        2. Page transition
      </h2>
      <Switcher label="Transition candidate" options={options} value={variant} onChange={setVariant} />

      <div
        className={
          full
            ? "fixed inset-0 z-(--z-transition) flex flex-col bg-bg"
            : "mt-6 flex flex-col overflow-hidden rounded-xl border border-line"
        }
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface-1 px-3 py-2 font-mono text-sm">
          {([{ name: "home" }, { name: "work" }, { name: "project", index: 0 }] as Route[]).map((r) => (
            <button key={r.name} type="button" aria-pressed={view.route.name === r.name} onClick={() => go(r)} className="lab-chip">
              {r.name}
            </button>
          ))}
          <span className="ml-2 hidden truncate text-subtle sm:inline">{path(view.route)}</span>
          <button type="button" onClick={() => setFull((f) => !f)} className="lab-chip ml-auto">
            {full ? "close (esc)" : "full screen"}
          </button>
        </div>

        <div ref={stage} className={`relative isolate overflow-hidden bg-surface-3 ${full ? "flex-1" : "h-[34rem]"}`}>
          {layers.map((l) => (
            <div key={l.key} data-layer={l.layer} data-lenis-prevent className="lab-layer absolute inset-0 overflow-auto bg-bg">
              {page(l.route)}
            </div>
          ))}
          <canvas ref={canvas} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-10 size-full" />
          <div ref={log} aria-hidden="true" className="invisible absolute bottom-6 left-6 z-20 font-mono text-sm whitespace-pre text-accent" />
          <div ref={slats} aria-hidden="true" className="invisible absolute inset-0 z-10">
            <div className="flex size-full">
              {Array.from({ length: SLATS }, (_, i) => (
                <i key={i} className="h-full flex-1 scale-x-0 border-l border-accent/30 bg-surface-1" />
              ))}
            </div>
            <span className="absolute inset-0 flex items-center justify-center overflow-hidden px-4">
              <span className="overflow-hidden py-2">
                <span ref={title} className="block text-center font-display text-display font-bold" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
