/*
 * Builds the site's photographs from the originals in raw/ (read only), in full
 * colour. "mask" shots grade the background found by scripts/cutout.mts (run it
 * first); "natural" shots lift the shadows and denoise lightly, nothing else.
 *
 *   npm run photos
 */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { shots, rawPath, type Shot } from "./lib/photo-shots.mts";

const OUT = "public/images/me";
const NAME: Record<Shot["id"], string> = { hero: "hero", about: "about-main", talk: "about-talk", contact: "contact" };
const MAX_W = 1400;
const GROUND = [11, 12, 11];
const WINE = [66, 14, 24];

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function region(shot: Shot, width: number, height: number) {
  const left = Math.round(shot.crop.x * width);
  const top = Math.round(shot.crop.y * height);
  return {
    left,
    top,
    width: Math.min(width - left, Math.round(shot.crop.w * width)),
    height: Math.min(height - top, Math.round(shot.crop.h * height)),
  };
}

const rgb = async (file: string, shot: Shot) => {
  const base = sharp(file).rotate();
  const { width, height } = await sharp(await base.toBuffer()).metadata();
  const r = region(shot, width!, height!);
  const w = Math.min(MAX_W, r.width);
  const h = Math.round((r.height / r.width) * w);
  return sharp(file).rotate().extract(r).resize(w, h).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
};

const alphaOf = async (shot: Shot, w: number, h: number) => {
  const file = `.cache/cutouts/${shot.id}.png`;
  const { width, height } = await sharp(file).metadata();
  const matte = await sharp(file).extract(region(shot, width!, height!)).resize(w, h).ensureAlpha().extractChannel("alpha").raw().toBuffer();
  // Tighten the model's soft matte: faint background goes, the edge stops glowing.
  return Buffer.from(matte.map((a) => Math.round(255 * smooth(0.32, 0.88, a / 255))));
};

const save = async (name: string, pixels: Buffer, w: number, h: number) => {
  const img = sharp(pixels, { raw: { width: w, height: h, channels: 3 } }).sharpen({ sigma: 0.7, m1: 0.4, m2: 1.4 });
  await writeFile(`${OUT}/${name}.webp`, await img.webp({ quality: 92, effort: 6 }).toBuffer());
  console.log(`${name}.webp ${w}×${h}`);
};

/** Skin stays warm; only the hard red spill from the curtain light is pulled back. */
const despill = (r: number, g: number) => (r > g * 1.75 ? g * 1.75 + (r - g * 1.75) * 0.45 : r);
/** The studio shots are underexposed: lift the midtones without touching black or white. */
const lift = (v: number) => 255 * Math.pow(v / 255, 0.9);

/** Separable box blur of one channel plane (w*h floats), radius r. */
function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k;
        if (xx >= 0 && xx < w) {
          sum += src[y * w + xx];
          n++;
        }
      }
      tmp[y * w + x] = sum / n;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const yy = y + k;
        if (yy >= 0 && yy < h) {
          sum += tmp[yy * w + x];
          n++;
        }
      }
      out[y * w + x] = sum / n;
    }
  return out;
}

/**
 * Night photos: lift the shadows on luma only (a gamma below 1, black stays black),
 * keep the colour by scaling the chroma with the lift, and denoise lightly. Chroma
 * noise (the coloured speckle) is smoothed hard; luma only a touch, so the face and
 * the hair keep their detail.
 */
function gradeNight(data: Buffer, w: number, h: number, gamma: number) {
  const n = w * h;
  const Y = new Float32Array(n);
  const Cb = new Float32Array(n);
  const Cr = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const [r, g, b] = [data[p * 3], data[p * 3 + 1], data[p * 3 + 2]];
    Y[p] = 0.299 * r + 0.587 * g + 0.114 * b;
    Cb[p] = b - Y[p];
    Cr[p] = r - Y[p];
  }
  const cb = boxBlur(Cb, w, h, 2);
  const cr = boxBlur(Cr, w, h, 2);
  const soft = boxBlur(Y, w, h, 1);
  const out = Buffer.alloc(n * 3);
  for (let p = 0; p < n; p++) {
    const y0 = Y[p] * 0.72 + soft[p] * 0.28;
    const y1 = 255 * Math.pow(y0 / 255, gamma);
    const gain = Math.min(1.6, Math.sqrt((y1 + 1) / (y0 + 1)));
    const r = y1 + cr[p] * gain;
    const b = y1 + cb[p] * gain;
    const g = (y1 - 0.299 * r - 0.114 * b) / 0.587;
    out[p * 3] = clamp(r);
    out[p * 3 + 1] = clamp(g);
    out[p * 3 + 2] = clamp(b);
  }
  return out;
}

await mkdir(OUT, { recursive: true });

// A designed award graphic, not a photograph: resized only, never graded.
await sharp("raw/WhatsApp Image 2026-12-09 at 9.05.21 PM.jpeg").rotate().webp({ quality: 90 }).toFile(`${OUT}/top-achiever.webp`);

for (const shot of shots) {
  const { data, info } = await rgb(rawPath(shot), shot);
  const { width: w, height: h } = info;
  if (shot.grade === "natural") {
    const graded = gradeNight(data, w, h, shot.lift ?? 0.85);
    for (let y = 0; y < h; y++) {
      const floor = smooth(0.78, 1, y / h) * 0.75; // melt the bottom edge into the page ground
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 3;
        for (let k = 0; k < 3; k++) graded[i + k] = clamp(graded[i + k] + (GROUND[k] - graded[i + k]) * floor);
      }
    }
    await save(NAME[shot.id], graded, w, h);
    continue;
  }
  const alpha = await alphaOf(shot, w, h);

  // Natural colour
  const natural = Buffer.from(data);
  for (let y = 0; y < h; y++) {
    const floor = smooth(0.7, 1, y / h) * 0.75; // melt the bottom edge into the page ground
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      let out: number[];
      if (shot.grade === "red") {
        const red = smooth(0.35, 0.65, r > 40 ? 1 - Math.max(g, b) / r : 0);
        const tone = [r * 0.46, g * 0.5 + r * 0.035, b * 0.5 + r * 0.065];
        out = [r, g, b].map((c, k) => c + (tone[k] - c) * red);
      } else {
        const person = alpha[y * w + x] / 255;
        const fg = [lift(despill(r, g)), lift(g), lift(b)];
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const bg =
          shot.id === "contact"
            ? [r, g, b].map((c) => (c * 0.55 + lum * 0.45) * 0.34)
            : GROUND.map((c, k) => c + (WINE[k] - c) * Math.pow(r / 255, 1.15));
        out = fg.map((c, k) => bg[k] + (c - bg[k]) * person);
      }
      for (let k = 0; k < 3; k++) natural[i + k] = clamp(out[k] + (GROUND[k] - out[k]) * floor);
    }
  }
  await save(NAME[shot.id], natural, w, h);
}
