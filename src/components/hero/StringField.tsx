import { gsap } from "@/lib/gsap";
import { FINE_POINTER_QUERY, prefersReducedMotion } from "@/lib/motion";
import { isScrolling } from "@/lib/scroll";

/**
 * "Strings": the dark around the hero as tightly strung threads that bend away from
 * the pointer and ripple with the scroll. Ported from Mohamed's prototype; the
 * numbers are his. The wrapper is what the scroll timeline dims, the canvas is what
 * fades in.
 */
export default function StringField() {
  return (
    <div className="field" aria-hidden="true">
      <canvas />
    </div>
  );
}

const INK = "242,244,240";
const ACC = "143,195,94";
const SEG = 28;
/** A pushed thread's tint, in four steps (alpha from 0.05 to 0.33). */
const STEPS = 4;
const TINTS = Array.from({ length: STEPS }, (_, i) => `rgba(${ACC},${(0.05 + ((i + 0.5) / STEPS) * 0.28).toFixed(3)})`);
const STYLES = [`rgba(${INK},0.04)`, `rgba(${INK},0.06)`, ...TINTS];

type Node = { ox: number; x: number; v: number };

/** Starts the threads on the canvas; returns the cleanup. `visible`: is the hero on screen. */
export function startStringField(cv: HTMLCanvasElement, visible: () => boolean): () => void {
  const cx = cv.getContext("2d");
  if (!cx) return () => {};
  const reduced = prefersReducedMotion();
  const P = { x: -9999, y: -9999, vx: 0, px: -9999, py: -9999 };
  let W = 0;
  let H = 0;
  let t = 0;
  let vel = 0;
  let lastY = window.scrollY;
  let strings: Node[][] = [];
  let settled = false;
  let last = performance.now();
  let resizing = 0;
  let fades: [CanvasGradient, number, number][] = [];
  const band = (from: number, to: number, y: number, h: number): [CanvasGradient, number, number] => {
    const g = cx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, `rgba(0,0,0,${from})`);
    g.addColorStop(1, `rgba(0,0,0,${to})`);
    return [g, y, h];
  };

  const draw = () => {
    // While the page moves only the ripple runs: the pointer's bend waits for it to rest.
    const R = isScrolling() ? 0 : W < 700 ? 90 : 150;
    const sh = H / SEG;
    let moving = false;
    // One path per look (plain, firm, four tints): about six strokes, not one per thread.
    const paths = STYLES.map(() => new Path2D());
    strings.forEach((pts, si) => {
      let near = 0;
      for (let j = 0; j <= SEG; j++) {
        const p = pts[j];
        const y = j * sh;
        const dx = p.x - P.x;
        const d = Math.hypot(dx, y - P.y);
        let f = 0;
        if (d < R) {
          const k = 1 - d / R;
          f = (dx >= 0 ? 1 : -1) * k * k * 26 + P.vx * k * 0.6;
          near = Math.max(near, k);
        }
        const wave = Math.sin(y * 0.012 + t * 1.4 + p.ox * 0.02) * vel * 0.9;
        p.v += (p.ox + f + wave - p.x) * 0.09;
        p.v *= 0.82;
        p.x += p.v;
        if (Math.abs(p.v) > 0.01) moving = true;
      }
      // Every fourth thread is a touch firmer, like the guide lines of a loom; pushed threads take a little of the accent.
      const path = paths[near > 0.05 ? 2 + Math.min(STEPS - 1, Math.floor(near * STEPS)) : si % 4 === 0 ? 1 : 0];
      path.moveTo(pts[0].x, 0);
      for (let j = 1; j <= SEG; j++) {
        const a = pts[j - 1];
        const b = pts[j];
        path.quadraticCurveTo(a.x, (j - 1) * sh, (a.x + b.x) / 2, (j - 0.5) * sh);
      }
      path.lineTo(pts[SEG].x, H);
    });
    cx.lineWidth = 1;
    paths.forEach((path, i) => {
      cx.strokeStyle = STYLES[i];
      cx.stroke(path);
    });
    fade();
    settled = !moving;
  };

  // The soft top and foot, erased into the drawing itself (a CSS mask would be re-applied to the whole layer every redraw).
  const fade = () => {
    cx.globalCompositeOperation = "destination-out";
    for (const [fill, y, h] of fades) {
      cx.fillStyle = fill;
      cx.fillRect(0, y, W, h);
    }
    cx.globalCompositeOperation = "source-over";
  };

  const frame = () => {
    const now = performance.now();
    t += Math.min(0.05, (now - last) / 1000);
    last = now;
    const sy = window.scrollY;
    vel += ((sy - lastY) * 0.08 - vel) * 0.15;
    lastY = sy;
    vel = Math.max(-12, Math.min(12, vel));
    // A pointer that has only just arrived has no speed: it would fling the threads.
    P.vx = P.px < -999 ? 0 : P.x - P.px;
    const moved = P.x !== P.px || P.y !== P.py;
    P.px = P.x;
    P.py = P.y;
    // At rest with a still pointer and no scroll nothing changes, so draw nothing.
    if (!moved && Math.abs(vel) < 0.02 && settled) return;
    cx.clearRect(0, 0, W, H);
    draw();
  };

  const size = () => {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    W = r.width;
    H = r.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Clear to 16%, solid to 78%, clear again at the foot.
    fades = [band(1, 0, 0, H * 0.16), band(0, 1, H * 0.78, H * 0.22)];
    const gap = W < 700 ? 22 : 18;
    strings = Array.from({ length: Math.ceil(W / gap) + 1 }, (_, i) =>
      Array.from({ length: SEG + 1 }, () => ({ ox: i * gap, x: i * gap, v: 0 })),
    );
    settled = false;
    if (reduced) {
      t = 3;
      frame();
    }
  };

  const onResize = () => {
    window.clearTimeout(resizing);
    resizing = window.setTimeout(size, 200);
  };
  const onPointer = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    P.x = e.clientX - r.left;
    P.y = e.clientY - r.top;
  };
  const onLeave = () => {
    P.x = P.y = -9999;
  };
  const tick = () => {
    if (visible() && !document.hidden) frame();
    else lastY = window.scrollY; // the scroll made while hidden is not a ripple on the way back
  };

  size();
  cv.style.opacity = "1";
  window.addEventListener("resize", onResize);
  if (!reduced) {
    if (window.matchMedia(FINE_POINTER_QUERY).matches) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    gsap.ticker.add(tick);
  }

  return () => {
    window.clearTimeout(resizing);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("pointerleave", onLeave);
    gsap.ticker.remove(tick);
  };
}
