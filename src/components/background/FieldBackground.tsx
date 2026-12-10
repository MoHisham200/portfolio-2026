"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/motion";
import { onSettled } from "@/lib/idle";

/**
 * Site-wide living background: a quiet field of square pixels on a grid.
 * Near the light source (the cursor, or a slow drifting light when the cursor
 * rests / on touch) the pixels bend away and turn into lime code glyphs.
 * Scrolling drifts the field (depth) and sends a soft wave through it.
 *
 * - 2D canvas, one draw pass per frame, ~1.5k points on desktop.
 * - Paused when the tab is hidden. Lighter on mobile (wider grid, no glyphs, 30fps).
 * - Reduced motion: drawn once, static, no listeners driving animation.
 */

const GLYPHS = "{}<>/;=()[]*+:._#$&|".split("");
const BASE_ALPHA = 0.075;
const ACCENT = [185, 242, 107] as const;
const WHITE = [242, 244, 240] as const;

type Point = { col: number; row: number; glyph: string; lit: number };

export default function FieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Created in the deferred start below, not at mount: the first GPU-backed canvas
    // context makes the renderer wait on the GPU process (about a second on a weak or
    // software GPU), which must never land before the first paint.
    let ctx!: CanvasRenderingContext2D;

    const fine = window.matchMedia(FINE_POINTER_QUERY).matches;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    // Low-end devices (few cores or little memory) get the mobile budget: wider grid,
    // no glyphs, 30fps. Every device caps the canvas resolution at 1.5x.
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowEnd = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    const rich = fine && !lowEnd;
    const spacing = rich ? 30 : fine ? 34 : 40;
    const radius = fine ? 150 : 120;
    const bend = fine ? 12 : 8;
    const frameInterval = rich ? 0 : 1000 / 30;
    const codeFont = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-jetbrains")
      .trim();
    const font = `500 12px ${codeFont || "ui-monospace, monospace"}`;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let points: Point[] = [];

    // Light source state
    const pointer = { x: -9999, y: -9999, lastMove: -Infinity };
    const light = { x: 0, y: 0, strength: 0 };
    let scrollY = window.scrollY;
    let lastScrollY = scrollY;
    let velocity = 0;

    let raf = 0;
    let lastFrame = 0;
    let running = false;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nextCols = Math.ceil(w / spacing) + 2;
      const nextRows = Math.ceil(h / spacing) + 3;
      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols;
        rows = nextRows;
        points = [];
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            points.push({
              col,
              row,
              glyph: GLYPHS[(col * 7 + row * 13 + ((col * row) % 5)) % GLYPHS.length],
              lit: 0,
            });
          }
        }
      }
      if (!light.strength) {
        light.x = w * 0.72;
        light.y = h * 0.3;
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      // Field drifts upward slowly as you scroll (wraps every cell) - reads as depth.
      const drift = (scrollY * 0.15) % spacing;
      const wave = Math.min(Math.abs(velocity), 40) * 0.18;
      const r2 = 2 * radius * radius;
      const lit: { x: number; y: number; p: Point; k: number }[] = [];

      ctx.fillStyle = `rgba(${WHITE[0]},${WHITE[1]},${WHITE[2]},${BASE_ALPHA})`;
      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        let x = (p.col - 0.5) * spacing;
        let y = (p.row - 1) * spacing - drift;
        if (wave > 0.05) y += Math.sin(x * 0.012 + t * 0.004) * wave;

        const dx = x - light.x;
        const dy = y - light.y;
        const d2 = dx * dx + dy * dy;
        const influence = light.strength > 0 ? Math.exp(-d2 / r2) * light.strength : 0;
        // ease each point's light so it trails off softly instead of snapping
        p.lit += (influence - p.lit) * 0.18;

        if (p.lit > 0.02) {
          const d = Math.sqrt(d2) || 1;
          x += (dx / d) * p.lit * bend;
          y += (dy / d) * p.lit * bend;
          lit.push({ x, y, p, k: p.lit });
        } else {
          ctx.rect(x, y, 1.5, 1.5);
        }
      }
      ctx.fill();

      if (lit.length) {
        ctx.font = font;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const { x, y, p, k } of lit) {
          const r = Math.round(WHITE[0] + (ACCENT[0] - WHITE[0]) * Math.min(1, k * 1.6));
          const g = Math.round(WHITE[1] + (ACCENT[1] - WHITE[1]) * Math.min(1, k * 1.6));
          const b = Math.round(WHITE[2] + (ACCENT[2] - WHITE[2]) * Math.min(1, k * 1.6));
          const a = BASE_ALPHA + k * 0.55;
          ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
          if (rich && k > 0.32) {
            ctx.fillText(p.glyph, x + 0.75, y + 0.75);
          } else {
            const s = 1.5 + k * 1.5;
            ctx.fillRect(x - (s - 1.5) / 2, y - (s - 1.5) / 2, s, s);
          }
        }
      }
    };

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (frameInterval && now - lastFrame < frameInterval) return;
      lastFrame = now;

      // scroll velocity (Lenis moves native scroll, so scrollY is the truth)
      scrollY = window.scrollY;
      velocity += (scrollY - lastScrollY - velocity) * 0.2;
      lastScrollY = scrollY;

      // light target: the pointer while it moves; a slow drift after 2.5s of rest (and on touch)
      const resting = !fine || now - pointer.lastMove > 2500 || pointer.x < -999;
      const tx = resting ? w * (0.5 + 0.34 * Math.sin(now * 0.00011)) : pointer.x;
      const ty = resting ? h * (0.42 + 0.26 * Math.sin(now * 0.00007 + 1.3)) : pointer.y;
      const targetStrength = resting ? (fine ? 0.4 : 0.32) : 1;
      const follow = resting ? 0.02 : 0.16;
      light.x += (tx - light.x) * follow;
      light.y += (ty - light.y) * follow;
      light.strength += (targetStrength - light.strength) * 0.05;

      draw(now);
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      lastScrollY = window.scrollY;
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMove = performance.now();
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.lastMove = -Infinity;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resize();
        if (reduced) drawStatic();
      });
    };

    // Static frame for reduced motion: the field with one fixed soft light, no motion.
    const drawStatic = () => {
      light.x = w * 0.72;
      light.y = h * 0.28;
      light.strength = 0.4;
      for (const p of points) p.lit = 0;
      // settle the eased light values without animating
      for (let i = 0; i < 30; i++) draw(0);
    };

    // The field is texture, not content: set it up once the page has loaded and the
    // browser is idle, so it never competes with hydration and the first paint.
    const cancelIdle = onSettled(() => {
      const context = canvas.getContext("2d", { alpha: true });
      if (!context) return;
      ctx = context;
      resize();
      window.addEventListener("resize", onResize);
      if (reduced) {
        drawStatic();
      } else {
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        document.addEventListener("visibilitychange", onVisibility);
        start();
      }
      canvas.style.opacity = "1";
    });

    return () => {
      cancelIdle();
      stop();
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-(--z-bg) overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block opacity-0 transition-opacity duration-(--dur-page) ease-out"
      />
      {/* vignette: keeps the edges and the reading column calm */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_40%,var(--bg)_100%)]" />
    </div>
  );
}
