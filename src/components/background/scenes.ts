/*
 * The painters behind `data-scene`. Each one draws a single frame into a canvas
 * the size of the screen; the engine decides when, where and how often.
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
  /** Desktop with a capable CPU: tighter grid, glyphs. */
  rich: boolean;
  font: string;
  /** Pointer in canvas coordinates; null when away or the section does not react. */
  pointer: { x: number; y: number } | null;
  /** Per-canvas memory (eased light, per-point glow). */
  state: SceneState;
};

export type SceneState = { x: number; y: number; strength: number; lit: Float32Array };

export const newState = (): SceneState => ({ x: -1, y: -1, strength: 0, lit: new Float32Array(0) });

const GLYPHS = "{}<>/;=()[]*+:._#$&|";
const WHITE = [242, 244, 240];
/** --accent as [r, g, b], read once in the browser (painters never run on the server). */
let limeCache: number[] | null = null;
const lime = () =>
  (limeCache ??= (getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().slice(1).match(/../g) ?? []).map((h) => parseInt(h, 16)));

const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (k: number) => WHITE.map((v, i) => Math.round(v + (lime()[i] - v) * Math.min(1, k)));
/** Stable pseudo-random 0..1 from two integers. */
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Pixels on a grid; near the light they bend away and turn into code. */
function field({ ctx, w, h, t, scroll, rich, font, pointer, state }: Frame) {
  const spacing = rich ? 38 : 46;
  const radius = rich ? 150 : 120;
  const cols = Math.ceil(w / spacing) + 2;
  const rows = Math.ceil(h / spacing) + 3;
  if (state.lit.length !== cols * rows) state.lit = new Float32Array(cols * rows);

  const resting = !pointer;
  const tx = pointer ? pointer.x : w * (0.62 + 0.28 * Math.sin(t * 0.11));
  const ty = pointer ? pointer.y : h * (0.4 + 0.26 * Math.sin(t * 0.07 + 1.3));
  if (state.x < 0) {
    state.x = w * 0.72;
    state.y = h * 0.3;
  }
  const follow = t === 0 ? 1 : resting ? 0.02 : 0.16;
  state.x += (tx - state.x) * follow;
  state.y += (ty - state.y) * follow;
  state.strength += ((resting ? 0.4 : 1) - state.strength) * (t === 0 ? 1 : 0.05);

  const drift = (scroll * 0.15) % spacing;
  const r2 = 2 * radius * radius;
  const glowing: number[] = [];
  ctx.fillStyle = rgba(WHITE, 0.075);
  ctx.beginPath();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      let x = (col - 0.5) * spacing;
      let y = (row - 1) * spacing - drift;
      const dx = x - state.x;
      const dy = y - state.y;
      const d2 = dx * dx + dy * dy;
      const target = Math.exp(-d2 / r2) * state.strength;
      const lit = (state.lit[i] += (target - state.lit[i]) * (t === 0 ? 1 : 0.18));
      if (lit > 0.02) {
        const d = Math.sqrt(d2) || 1;
        x += (dx / d) * lit * 12;
        y += (dy / d) * lit * 12;
        glowing.push(x, y, lit, col * 7 + row * 13);
      } else ctx.rect(x, y, 1.5, 1.5);
    }
  }
  ctx.fill();

  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < glowing.length; i += 4) {
    const [x, y, k, seed] = [glowing[i], glowing[i + 1], glowing[i + 2], glowing[i + 3]];
    ctx.fillStyle = rgba(mix(k * 1.6), 0.075 + k * 0.55);
    if (rich && k > 0.32) ctx.fillText(GLYPHS[seed % GLYPHS.length], x, y);
    else ctx.fillRect(x, y, 1.5 + k * 1.5, 1.5 + k * 1.5);
  }
}

/** Reading sections: the same grid, still. Nothing moves under text that is read. */
function gridCalm({ ctx, w, h, rich }: Frame) {
  const spacing = rich ? 36 : 44;
  const dx = 0;
  const dy = 0;
  ctx.fillStyle = rgba(WHITE, 0.07);
  ctx.beginPath();
  for (let y = -spacing; y < h + spacing; y += spacing) {
    for (let x = -spacing; x < w + spacing; x += spacing) ctx.rect(x + dx, y - dy + spacing, 1.5, 1.5);
  }
  ctx.fill();
}

/** A few columns of code falling very slowly, mostly in the margins. */
function rain({ ctx, w, h, t, rich, font }: Frame) {
  const gap = rich ? 76 : 64;
  const line = 22;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let c = 0; c * gap < w; c++) {
    if (hash(c, 1) < 0.35) continue;
    const x = c * gap + gap / 2;
    const speed = 9 + hash(c, 2) * 12;
    const length = 4 + Math.floor(hash(c, 3) * 6);
    const span = h + length * line + 240;
    const head = ((t * speed + hash(c, 4) * span) % span) - 40;
    // Quieter in the middle, where the content is.
    const edge = 0.45 + 0.55 * Math.abs((x / w) * 2 - 1);
    for (let i = 0; i < length; i++) {
      const y = head - i * line;
      if (y < -line || y > h + line) continue;
      ctx.fillStyle = rgba(i === 0 ? lime() : WHITE, (i === 0 ? 0.34 : 0.13 * (1 - i / length)) * edge);
      ctx.fillText(GLYPHS[Math.floor(hash(c, i) * GLYPHS.length)], x, y);
    }
  }
}

/** Rows of pixels carrying a wave that moves only as you scroll. */
function wave({ ctx, w, h, scroll, rich }: Frame) {
  const spacing = rich ? 26 : 34;
  const rows = Math.ceil(h / spacing);
  const phase = scroll * 0.012;
  for (let col = 0; col * spacing < w; col++) {
    const x = col * spacing + 4;
    for (let row = 0; row <= rows; row++) {
      const s = Math.sin(x * 0.009 + row * 0.34 - phase);
      const crest = Math.max(0, s) ** 6;
      ctx.fillStyle = rgba(mix(crest), 0.05 + crest * 0.22);
      const size = 1.5 + crest * 1.5;
      ctx.fillRect(x, row * spacing + s * 9, size, size);
    }
  }
}

/**
 * Construction lines and the real measurements of the screen they are drawn on.
 * They draw themselves as the section scrolls in (columns first, then the rows,
 * then the dimension line), and stay drawn. Reduced motion: drawn complete.
 */
function blueprint({ ctx, w, h, font, scroll }: Frame) {
  // scroll is 0 under reduced motion (and off screen, where nothing is drawn).
  const p = scroll <= 0 ? 1 : Math.min(1, scroll / (h * 0.85));
  const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3;
  const container = Math.min(w, 1440);
  const gutter = Math.max(20, Math.min(40, w * 0.019 + 13));
  const left = Math.round((w - container) / 2 + gutter) + 0.5;
  const right = Math.round(w - left) + 0.5;
  const column = (right - left) / (w < 768 ? 4 : 12);

  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(WHITE, 0.035);
  ctx.beginPath();
  let i = 0;
  for (let x = left; x <= right + 1; x += column, i++) {
    const k = ease(p * 1.8 - i * 0.05);
    if (k <= 0) continue;
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, h * k);
  }
  const rows = ease(p * 1.6 - 0.3);
  for (let y = 120.5; y < h && rows > 0; y += 240) {
    ctx.moveTo(0, y);
    ctx.lineTo(w * rows, y);
  }
  ctx.stroke();

  // Dimension line across the content, with its ticks: the last to arrive.
  if (p < 0.6) return;
  ctx.globalAlpha = ease((p - 0.6) / 0.4);
  const dim = h - 36.5;
  ctx.strokeStyle = rgba(lime(), 0.22);
  ctx.fillStyle = rgba(lime(), 0.45);
  ctx.beginPath();
  ctx.moveTo(left, dim);
  ctx.lineTo(right, dim);
  for (const x of [left, right]) {
    ctx.moveTo(x, dim - 6);
    ctx.lineTo(x, dim + 6);
  }
  for (let y = 120.5; y < h; y += 240) {
    for (const x of [left, right]) {
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x, y + 7);
    }
  }
  ctx.stroke();
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillText(`${Math.round(right - left)}`, w / 2, dim - 4);
  ctx.textAlign = "left";
  ctx.fillText(`${Math.round(column)}`, left + 4, 118);
  ctx.globalAlpha = 1;
}

export const scenes: Record<SceneName, { paint: (f: Frame) => void; animates: boolean; scrollOnly?: boolean }> = {
  field: { paint: field, animates: true },
  "grid-calm": { paint: gridCalm, animates: false },
  rain: { paint: rain, animates: true },
  wave: { paint: wave, animates: true, scrollOnly: true },
  blueprint: { paint: blueprint, animates: true, scrollOnly: true },
};
