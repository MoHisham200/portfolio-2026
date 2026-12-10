"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const GLYPHS = "{}<>/;=()[]*+:#$&|";
const STEP = 16;

type Dot = { x: number; y: number; edge: number; lit: number; glyph: string };

/**
 * The pixel field behind a cut-out. It reads the cut-out's alpha, so it knows where
 * the silhouette is: pixels just outside it light up as code glyphs around the
 * pointer. At rest a faint halo traces the outline.
 */
export default function SilhouetteField({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d")!;
    const reduced = prefersReducedMotion();
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim() || "monospace";
    const image = new window.Image();
    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    const pointer = { x: -999, y: -999 };

    const build = () => {
      w = host.clientWidth;
      h = host.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const probe = document.createElement("canvas");
      probe.width = w;
      probe.height = h;
      const p = probe.getContext("2d", { willReadFrequently: true })!;
      p.drawImage(image, 0, 0, w, h);
      const alpha = p.getImageData(0, 0, w, h).data;
      const solid = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < w && y < h && alpha[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128;

      dots = [];
      for (let y = STEP / 2; y < h; y += STEP) {
        for (let x = STEP / 2; x < w; x += STEP) {
          if (solid(x, y)) continue;
          let edge = 0;
          for (let ring = 1; ring <= 3 && !edge; ring++) {
            for (let a = 0; a < 8; a++) {
              const angle = (a * Math.PI) / 4;
              if (solid(x + Math.cos(angle) * ring * STEP, y + Math.sin(angle) * ring * STEP)) {
                edge = 1 - (ring - 1) / 3;
                break;
              }
            }
          }
          dots.push({ x, y, edge, lit: 0, glyph: GLYPHS[(x * 7 + y * 13) % GLYPHS.length | 0] });
        }
      }
      draw(0);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `500 11px ${mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Touch screens have no hover: a band of light climbs the outline instead.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const scan = h - ((now * 0.09) % (h + 200)) + 100;
      for (const d of dots) {
        const near = Math.exp(-((d.x - pointer.x) ** 2 + (d.y - pointer.y) ** 2) / 9000);
        const band = touch && !reduced ? Math.exp(-((d.y - scan) ** 2) / 2600) : 0;
        const target = d.edge * Math.max(0.22, near, band) + (1 - d.edge) * near * 0.25;
        d.lit = reduced ? target : d.lit + (target - d.lit) * 0.16;
        if (d.lit > 0.2) {
          ctx.fillStyle = `rgba(185,242,107,${Math.min(1, d.lit)})`;
          ctx.fillText(d.glyph, d.x, d.y);
        } else {
          ctx.fillStyle = `rgba(242,244,240,${0.09 + d.lit})`;
          ctx.fillRect(d.x, d.y, 1.5, 1.5);
        }
      }
    };

    const loop = (now: number) => {
      draw(now);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: globalThis.PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      if (reduced) draw(0);
    };
    const onLeave = () => {
      pointer.x = pointer.y = -999;
      if (reduced) draw(0);
    };

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced && dots.length) raf = requestAnimationFrame(loop);
    });
    const resizer = new ResizeObserver(() => image.complete && image.naturalWidth && build());

    image.onload = () => {
      build();
      watcher.observe(host);
      resizer.observe(host);
    };
    image.src = src;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    return () => {
      image.onload = null;
      cancelAnimationFrame(raf);
      watcher.disconnect();
      resizer.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [src]);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />;
}
