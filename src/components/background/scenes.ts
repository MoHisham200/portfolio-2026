/*
 * The painters behind `data-scene`. Each one draws a single frame into a canvas
 * the size of the screen; the engine decides when, where and how often.
 *
 * One material for the whole site: fine hairlines, the same family as the hero's
 * strings. No dot grids, no falling code, no glow. Ink at 3-7%, the accent only
 * where something is touched, never more than ~22%.
 */

export type SceneName = "field" | "grid-calm" | "rain" | "wave" | "blueprint";

export type Frame = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds. 0 for a still frame. */
  t: number;
  /** How far the section has travelled through the screen, in pixels. */
  scroll: number;
  /** Desktop with a capable CPU. */
  rich: boolean;
  font: string;
  /** Pointer in canvas coordinates; null when away or the section does not react. */
  pointer: { x: number; y: number } | null;
  /** Per-canvas memory. */
  state: SceneState;
  /** This frame's length in 30fps steps (1, or less at a faster rate). */
  step: number;
};

export type SceneState = { x: number; y: number; strength: number; lit: Float32Array };

export const newState = (): SceneState => ({ x: -1, y: -1, strength: 0, lit: new Float32Array(0) });

const INK = [242, 244, 240];
/** --accent as [r, g, b], read once in the browser (painters never run on the server). */
let accentCache: number[] | null = null;
const accent = () =>
  (accentCache ??= (getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().slice(1).match(/../g) ?? []).map((h) => parseInt(h, 16)));
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

/** Smooth value noise, 0..1, stable for the same inputs. */
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (v: number) => v * v * (3 - 2 * v);
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

/**
 * "field" - Threads. Vertical hairlines strung across the section that bend away
 * from the pointer and settle back on a spring. Still when nothing touches them.
 */
const SEG = 24;
function field({ ctx, w, h, t, pointer, state, rich, step }: Frame) {
  const gap = rich ? 22 : 28;
  const cols = Math.ceil(w / gap) + 1;
  const n = cols * (SEG + 1);
  // lit = [x offset, velocity] per node
  if (state.lit.length !== n * 2) state.lit = new Float32Array(n * 2);
  const L = state.lit;
  const R = w < 700 ? 90 : 150;
  const sh = h / SEG;
  // pointer speed, eased
  const px = pointer ? pointer.x : -9999;
  const py = pointer ? pointer.y : -9999;
  const vx = pointer && state.strength ? (px - state.x) / step : 0;
  const damp = 0.82 ** step;
  state.x = px;
  state.strength = pointer ? 1 : 0;
  const still = t === 0;
  ctx.lineWidth = 1;
  for (let c = 0; c < cols; c++) {
    const ox = c * gap + 0.5;
    let near = 0;
    ctx.beginPath();
    let prevX = 0;
    for (let j = 0; j <= SEG; j++) {
      const i = (c * (SEG + 1) + j) * 2;
      const y = j * sh;
      let f = 0;
      const dx = ox + L[i] - px;
      const d = Math.hypot(dx, y - py);
      if (d < R) {
        const k = 1 - d / R;
        f = (dx >= 0 ? 1 : -1) * k * k * 22 + vx * k * 0.5;
        near = Math.max(near, k);
      }
      if (!still) {
        // Velocity is kept per 30fps step, so the spring feels the same at any frame rate.
        L[i + 1] = (L[i + 1] + (f - L[i]) * 0.09 * step) * damp;
        L[i] += L[i + 1] * step;
      }
      const x = ox + L[i];
      if (j === 0) ctx.moveTo(x, 0);
      else ctx.quadraticCurveTo(prevX, (j - 1) * sh, (prevX + x) / 2, (j - 0.5) * sh);
      prevX = x;
    }
    ctx.lineTo(prevX, h);
    const base = c % 4 === 0 ? 0.055 : 0.035;
    ctx.strokeStyle = near > 0.05 ? rgba(accent(), base + near * 0.22) : rgba(INK, base);
    ctx.stroke();
  }
}

/**
 * "grid-calm" - Paper. Reading sections get no pattern at all: a fine, still film
 * grain and one soft tonal step from the top, like light falling on stock.
 */
function gridCalm({ ctx, w, h }: Frame) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, rgba(INK, 0.03));
  g.addColorStop(0.55, rgba(INK, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Grain: 1px specks, seeded so it never shimmers between redraws.
  const count = Math.round((w * h) / 42);
  ctx.fillStyle = rgba(INK, 0.045);
  ctx.beginPath();
  for (let i = 0; i < count; i++) ctx.rect(Math.floor(hash(i, 3.1) * w), Math.floor(hash(i, 7.7) * h), 1, 1);
  ctx.fill();
}

/**
 * "rain" - Contours. Hairline height lines of a slow terrain; the scroll moves
 * the terrain under them. Every fifth line is a touch firmer.
 */
function rain({ ctx, w, h, scroll, rich }: Frame) {
  const cell = rich ? 14 : 18;
  const cols = Math.ceil(w / cell) + 1;
  const rows = Math.ceil(h / cell) + 1;
  const sc = 0.0026;
  const off = scroll * 0.0008;
  const v = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = c * cell * sc;
      const y = r * cell * sc;
      // three octaves on rotated axes, so no line runs along the lattice
      const x1 = x * 0.8 - y * 0.6 + off;
      const y1 = x * 0.6 + y * 0.8;
      const x2 = (x * 0.31 + y * 0.95) * 2.03 - off * 0.5;
      const y2 = (y * 0.31 - x * 0.95) * 2.03 + 3.7;
      const x3 = (x * 0.97 + y * 0.24) * 4.1;
      const y3 = (y * 0.97 - x * 0.24) * 4.1 + off * 0.3;
      v[r * cols + c] = noise(x1, y1) * 0.56 + noise(x2, y2) * 0.3 + noise(x3, y3) * 0.14;
    }
  const LEVELS = 22;
  // Each cell is visited once, for only the levels that cross it; two strokes in all.
  const plain = new Path2D();
  const firm = new Path2D();
  for (let r = 0; r < rows - 1; r++)
    for (let c = 0; c < cols - 1; c++) {
      const a = v[r * cols + c];
      const b = v[r * cols + c + 1];
      const d = v[(r + 1) * cols + c];
      const e = v[(r + 1) * cols + c + 1];
      const from = Math.max(1, Math.floor(Math.min(a, b, d, e) * LEVELS));
      const to = Math.min(LEVELS - 1, Math.ceil(Math.max(a, b, d, e) * LEVELS));
      for (let l = from; l <= to; l++) {
        const iso = l / LEVELS;
        const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (e > iso ? 2 : 0) | (d > iso ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const path = l % 5 === 0 ? firm : plain;
        const x0 = c * cell;
        const y0 = r * cell;
        const lerp = (p: number, q: number) => (iso - p) / (q - p || 1e-6);
        const top = [x0 + cell * lerp(a, b), y0];
        const right = [x0 + cell, y0 + cell * lerp(b, e)];
        const bottom = [x0 + cell * lerp(d, e), y0 + cell];
        const left = [x0, y0 + cell * lerp(a, d)];
        const seg = (p: number[], q: number[]) => {
          path.moveTo(p[0], p[1]);
          path.lineTo(q[0], q[1]);
        };
        switch (idx) {
          case 1: case 14: seg(left, bottom); break;
          case 2: case 13: seg(bottom, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(top, right); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(left, top); break;
          case 5: seg(left, top); seg(bottom, right); break;
          case 10: seg(top, right); seg(left, bottom); break;
        }
      }
    }
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(INK, 0.045);
  ctx.stroke(plain);
  ctx.strokeStyle = rgba(INK, 0.075);
  ctx.stroke(firm);
}

/**
 * "wave" - Swell. Horizontal hairlines; one long, soft swell travels through them
 * as you scroll, and the lines on its crest take a little of the accent.
 */
function wave({ ctx, w, h, scroll, rich }: Frame) {
  const gap = rich ? 22 : 28;
  const step = 16;
  const phase = scroll * 0.004;
  const rows = Math.ceil(h / gap) + 1;
  ctx.lineWidth = 1;
  for (let r = 0; r < rows; r++) {
    const y0 = r * gap + 0.5;
    let crest = 0;
    ctx.beginPath();
    for (let x = 0; x <= w + step; x += step) {
      const s = Math.sin(x * 0.0042 - r * 0.22 + phase);
      const k = Math.max(0, s) ** 3;
      crest = Math.max(crest, k * (0.5 + 0.5 * Math.sin(r * 0.3 - phase * 0.7)));
      const y = y0 - k * 10;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const base = r % 4 === 0 ? 0.05 : 0.032;
    ctx.strokeStyle = crest > 0.55 ? rgba(accent(), base + (crest - 0.55) * 0.3) : rgba(INK, base);
    ctx.stroke();
  }
}

/**
 * "blueprint" - Rules. The layout's own column lines draw themselves down as the
 * section scrolls in (columns first, then a few rows), and stay. No numbers, no marks.
 */
function blueprint({ ctx, w, h, scroll }: Frame) {
  const p = scroll <= 0 ? 1 : Math.min(1, scroll / (h * 0.85));
  const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3;
  const container = Math.min(w, 1440);
  const gutter = Math.max(20, Math.min(40, w * 0.019 + 13));
  const left = Math.round((w - container) / 2 + gutter) + 0.5;
  const right = Math.round(w - left) + 0.5;
  const column = (right - left) / (w < 768 ? 4 : 12);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(INK, 0.04);
  ctx.beginPath();
  let i = 0;
  for (let x = left; x <= right + 1; x += column, i++) {
    const k = ease(p * 1.8 - i * 0.05);
    if (k <= 0) continue;
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, h * k);
  }
  const rows = ease(p * 1.6 - 0.3);
  for (let y = 160.5; y < h && rows > 0; y += 320) {
    ctx.moveTo(0, y);
    ctx.lineTo(w * rows, y);
  }
  ctx.stroke();
}

export const scenes: Record<SceneName, { paint: (f: Frame) => void; animates: boolean; scrollOnly?: boolean }> = {
  field: { paint: field, animates: true },
  "grid-calm": { paint: gridCalm, animates: false },
  rain: { paint: rain, animates: true, scrollOnly: true },
  wave: { paint: wave, animates: true, scrollOnly: true },
  blueprint: { paint: blueprint, animates: true, scrollOnly: true },
};
