/*
 * Builds the three photo candidates for /lab from the originals in raw/ (read only).
 * Run scripts/cutout.mts first.
 *
 *   node scripts/lab-photos.mts
 *
 *   <id>-natural.webp  full colour, red studio curtain graded to deep wine
 *   <id>-cutout.webp   transparent background, lime rim light on the right edge
 *   <id>-frame.webp    the crop as shot, no grade
 */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { shots, rawPath, type Shot } from "./lib/photo-shots.mts";

const OUT = "public/lab";
const MAX_W = 1400;
const GROUND = [11, 12, 11];
const WINE = [66, 14, 24];
const LIME = [185, 242, 107];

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

const save = async (name: string, pixels: Buffer, w: number, h: number, channels: 3 | 4) => {
  const img = sharp(pixels, { raw: { width: w, height: h, channels } }).sharpen({ sigma: 0.7, m1: 0.4, m2: 1.4 });
  await writeFile(`${OUT}/${name}.webp`, await img.webp({ quality: 92, alphaQuality: 100, effort: 6 }).toBuffer());
  console.log(`${name}.webp ${w}×${h}`);
};

/** Skin stays warm; only the hard red spill from the curtain light is pulled back. */
const despill = (r: number, g: number) => (r > g * 1.75 ? g * 1.75 + (r - g * 1.75) * 0.45 : r);
/** The studio shots are underexposed: lift the midtones without touching black or white. */
const lift = (v: number) => 255 * Math.pow(v / 255, 0.9);

await mkdir(OUT, { recursive: true });
const dims: Record<string, { w: number; h: number }> = {};

for (const shot of shots) {
  const { data, info } = await rgb(rawPath(shot), shot);
  const { width: w, height: h } = info;
  dims[shot.id] = { w, h };
  const alpha = await alphaOf(shot, w, h);

  await save(`${shot.id}-frame`, data, w, h, 3);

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
  await save(`${shot.id}-natural`, natural, w, h, 3);

  // Cut-out with a rim light: where the person is, but a few pixels to the right they are not.
  const soft = await sharp(alpha, { raw: { width: w, height: h, channels: 1 } }).blur(Math.max(1, w / 360)).toColourspace("b-w").raw().toBuffer();
  const shift = Math.round(w / 230);
  const cut = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const floor = smooth(0.82, 1, y / h);
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 3;
      const a = alpha[p] / 255;
      const outside = 1 - soft[y * w + Math.min(w - 1, x + shift)] / 255;
      const rim = a * outside * 0.55;
      const fg = [lift(despill(data[i], data[i + 1])), lift(data[i + 1]), lift(data[i + 2])];
      for (let k = 0; k < 3; k++) cut[p * 4 + k] = clamp(255 - (255 - fg[k]) * (1 - (LIME[k] / 255) * rim));
      cut[p * 4 + 3] = clamp(alpha[p] * (1 - floor));
    }
  }
  await save(`${shot.id}-cutout`, cut, w, h, 4);
}

await writeFile(`${OUT}/photos.json`, JSON.stringify(dims, null, 2) + "\n");
