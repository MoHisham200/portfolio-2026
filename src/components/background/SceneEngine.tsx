import { useEffect } from "react";
import { useLocation } from "react-router";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/motion";
import { onSettled } from "@/lib/idle";
import { isRailMoving, isScrolling } from "@/lib/scroll";
import { onFrame } from "@/lib/ticker";
import { newState, scenes, type SceneName, type SceneState } from "./scenes";

/*
 * One engine for every background. A section asks for a scene with
 * data-scene="field | grid-calm | rain | wave | blueprint", and for pointer
 * reaction with data-pointer. The engine gives each section that is on screen a
 * screen-sized canvas that sticks inside it, picks the one covering most of the
 * view as active and cross-fades the others down.
 *
 * - One loop for all of them; nothing off screen is drawn or even allocated.
 * - Scenes tied to the scroll draw on every frame the scroll moved, in step with Lenis.
 *   Pointer threads run at 30fps until the pointer moves.
 * - Mobile and low-end: wider grids, canvas capped at 1.5x.
 * - Reduced motion: one still frame per section.
 */

type Layer = {
  section: HTMLElement;
  scene: SceneName;
  host: HTMLDivElement | null;
  canvas: HTMLCanvasElement | null;
  state: SceneState;
  visible: number;
  drawnAt: number;
  /** Cached, so a frame reads no layout: canvas size, and the section's top in the document. */
  w: number;
  h: number;
  docTop: number;
};

export default function SceneEngine() {
  const pathname = useLocation().pathname;

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER_QUERY).matches;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const rich = fine && (nav.hardwareConcurrency ?? 8) > 4 && (nav.deviceMemory ?? 8) > 4;
    // Threads left alone need no more than 30 frames a second.
    const interval = 1000 / 30 - 2;

    const layers = new Map<HTMLElement, Layer>();
    const pointer = { x: 0, y: 0, moved: -Infinity };
    let font = "12px ui-monospace, monospace";
    let active: Layer | null = null;
    let stopFrames = () => {};
    let last = 0;
    let observer: IntersectionObserver | null = null;

    const mount = (layer: Layer) => {
      if (layer.host) return;
      const host = document.createElement("div");
      host.className = "scene";
      host.setAttribute("aria-hidden", "true");
      const canvas = document.createElement("canvas");
      host.append(canvas);
      layer.section.append(host);
      layer.host = host;
      hostOf.set(host, layer);
      layer.canvas = canvas;
      layer.drawnAt = -1;
      layer.w = canvas.clientWidth;
      layer.h = canvas.clientHeight;
      layer.docTop = layer.section.getBoundingClientRect().top + window.scrollY;
      sizes.observe(host);
    };
    const unmount = (layer: Layer) => {
      if (layer.host) {
        sizes.unobserve(layer.host);
        hostOf.delete(layer.host);
      }
      layer.host?.remove();
      layer.host = layer.canvas = null;
    };

    // Sizes and positions change on resize, not per frame: observed, then cached.
    const hostOf = new Map<Element, Layer>();
    const sizes = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const layer = hostOf.get(entry.target);
        if (!layer?.canvas) continue;
        layer.w = layer.canvas.clientWidth;
        layer.h = layer.canvas.clientHeight;
        layer.docTop = layer.section.getBoundingClientRect().top + window.scrollY;
        layer.drawnAt = -1;
      }
    });
    const reflow = new ResizeObserver(() => {
      for (const l of layers.values()) if (l.host) l.docTop = l.section.getBoundingClientRect().top + window.scrollY;
    });
    reflow.observe(document.body);

    const paint = (layer: Layer, now: number, step = 1) => {
      const { canvas, section, w, h } = layer;
      if (!canvas || !w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const resized = canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr);
      const scroll = window.innerHeight - (layer.docTop - window.scrollY);
      const spec = scenes[layer.scene];

      // Still scenes redraw only when their box (or, for the wave, the scroll) changes.
      // (Rules are finished once their section has passed one screen: nothing changes after.)
      const stamp = spec.scrollOnly ? Math.round(layer.scene === "blueprint" ? Math.min(scroll, h) : scroll) : 0;
      if (!resized && (reduced || !spec.animates || spec.scrollOnly) && layer.drawnAt === stamp) return;
      layer.drawnAt = stamp;

      if (resized) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const reacts = fine && !reduced && "pointer" in section.dataset && now - pointer.moved < 2500;
      // The one place a rect is read, and only while the pointer is actually acting on it.
      const rect = reacts ? canvas.getBoundingClientRect() : null;
      const x = rect ? pointer.x - rect.left : -1;
      const y = rect ? pointer.y - rect.top : -1;
      spec.paint({
        ctx,
        w,
        h,
        t: reduced ? 0 : now / 1000,
        scroll: reduced ? 0 : scroll,
        rich,
        font,
        pointer: reacts && x >= 0 && x <= w && y >= 0 && y <= h ? { x, y } : null,
        state: layer.state,
        step,
      });
      // Soft edges, so neighbouring scenes melt into each other: erased in the canvas
      // (a gradient fill) instead of a CSS mask. The first screen of a page ("field")
      // fades only at the bottom.
      const edge = ctx.createLinearGradient(0, 0, 0, h);
      if (layer.scene === "field") {
        edge.addColorStop(0.8, "rgba(0,0,0,0)");
        edge.addColorStop(1, "rgba(0,0,0,1)");
      } else {
        edge.addColorStop(0, "rgba(0,0,0,1)");
        edge.addColorStop(0.12, "rgba(0,0,0,0)");
        edge.addColorStop(0.88, "rgba(0,0,0,0)");
        edge.addColorStop(1, "rgba(0,0,0,1)");
      }
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
    };

    const pick = () => {
      let best: Layer | null = null;
      for (const l of layers.values()) if (l.visible > (best?.visible ?? 0)) best = l;
      active = best;
      for (const l of layers.values()) if (l.host) l.host.dataset.active = String(l === active);
    };

    const frame = (now: number, dt: number) => {
      const beat = now - last >= interval;
      if (beat) last = now;
      const pointing = now - pointer.moved < 120;
      // The Home work rail is sliding: nothing behind it draws.
      if (isRailMoving()) return;
      for (const layer of layers.values()) {
        if (!layer.host) continue;
        // A stacked layer that is almost fully covered is not worth a frame.
        if (layer.section.closest("[data-covered]")) continue;
        // Tied to the scroll: every frame it moved (paint skips when it has not).
        if (scenes[layer.scene].scrollOnly) {
          paint(layer, now);
          continue;
        }
        // One canvas animates at a time; the others are drawn once and left still.
        if (layer.drawnAt !== -1 && (layer !== active || isScrolling())) continue;
        if (pointing) paint(layer, now, Math.min(1, Math.max(0.25, dt / (1000 / 30))));
        else if (beat) paint(layer, now);
      }
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.moved = performance.now();
    };

    const cancel = onSettled(() => {
      const code = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim();
      if (code) font = `500 12px ${code}, ui-monospace, monospace`;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const layer = layers.get(entry.target as HTMLElement);
            if (!layer) continue;
            layer.visible = entry.isIntersecting ? entry.intersectionRect.height : 0;
            if (entry.isIntersecting) mount(layer);
            else unmount(layer);
          }
          pick();
        },
        { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
      );

      for (const section of document.querySelectorAll<HTMLElement>("[data-scene]")) {
        const scene = section.dataset.scene as SceneName;
        if (!scenes[scene]) continue;
        layers.set(section, { section, scene, host: null, canvas: null, state: newState(), visible: 0, drawnAt: -1, w: 0, h: 0, docTop: 0 });
        observer.observe(section);
      }
      window.addEventListener("pointermove", onPointer, { passive: true });
      stopFrames = onFrame(frame);
    });

    return () => {
      cancel();
      stopFrames();
      observer?.disconnect();
      sizes.disconnect();
      reflow.disconnect();
      window.removeEventListener("pointermove", onPointer);
      for (const layer of layers.values()) unmount(layer);
    };
  }, [pathname]);

  return null;
}
