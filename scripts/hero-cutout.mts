/*
 * The Home hero cut-out: the beach photo (black T-shirt) with its background
 * removed, waist up, at the source's own resolution (never upscaled).
 *
 *   npm run hero:cutout
 *
 * raw/ is read only. The matte comes from @imgly/background-removal-node with the
 * largest model the Node package ships ("medium"); it is cached in .cache/cutouts
 * so re-grading does not re-run the model. The package is AGPL and a
 * devDependency only: it runs here and is never bundled.
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import sharp from "sharp";
import { removeBackground } from "@imgly/background-removal-node";

const RAW = "raw/WhatsApp Image 2026-12-09 at 9.08.51 PM.jpeg";
const CACHE = ".cache/cutouts/hero-beach.png";
const OUT = "public/images/me/hero-cutout.webp";
const FORCE = process.argv.includes("--force");

await mkdir(".cache/cutouts", { recursive: true });
const cached = await access(CACHE).then(() => true, () => false);
if (FORCE || !cached) {
  const input = new Blob([await readFile(RAW)], { type: "image/jpeg" });
  const result = await removeBackground(input, { model: "medium", output: { format: "image/png", quality: 1 } });
  await writeFile(CACHE, Buffer.from(await result.arrayBuffer()));
  console.log("matte: model run");
}

const { data, info } = await sharp(CACHE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// The figure's box, from the matte.
let top = H, left = W, right = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (data[(y * W + x) * 4 + 3] > 128) {
      if (y < top) top = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }

// Waist up: the ring wraps the head and shoulders, the CSS fades the bottom edge.
const pad = Math.round((right - left) * 0.04);
const box = {
  left: Math.max(0, left - pad),
  top: Math.max(0, top - pad),
  width: Math.min(W, right + pad) - Math.max(0, left - pad),
  height: 0,
};
box.height = Math.min(H - box.top, Math.round(box.width * 1.18));

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const { data: px } = await sharp(CACHE)
  .extract(box)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const w = box.width;
const h = box.height;
for (let i = 0; i < px.length; i += 4) {
  // Night shot: lift the midtones without touching black or white.
  for (let c = 0; c < 3; c++) px[i + c] = Math.round(255 * Math.pow(px[i + c] / 255, 0.82));
  // Tighten the soft matte: the faint sky and sea go, the hair keeps its wisps.
  px[i + 3] = Math.round(255 * smooth(0.22, 0.92, px[i + 3] / 255));
}

// Edge pixels still carry the blue sky. Give every see-through pixel the colour of
// the solid figure next to it (the mean of opaque neighbours within 4px).
const src = Buffer.from(px);
const R = 4;
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (src[i + 3] === 0 || src[i + 3] > 242) continue;
    let r = 0, g = 0, b = 0, n = 0;
    for (let dy = -R; dy <= R; dy++)
      for (let dx = -R; dx <= R; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = (yy * w + xx) * 4;
        if (src[j + 3] > 242) {
          r += src[j]; g += src[j + 1]; b += src[j + 2]; n++;
        }
      }
    if (n) {
      px[i] = Math.round(r / n);
      px[i + 1] = Math.round(g / n);
      px[i + 2] = Math.round(b / n);
    }
  }

// The source is small (the figure is ~320px wide in a 960px WhatsApp photo). Lanczos
// 2x with a light denoise first, so the browser never stretches JPEG blocks itself.
const SCALE = 2;

await writeFile(
  OUT,
  await sharp(
    await sharp(px, { raw: { width: w, height: h, channels: 4 } }).blur(0.45).png().toBuffer(),
  )
    .resize(w * SCALE, h * SCALE, { kernel: "lanczos3" })
    .sharpen({ sigma: 0.9, m1: 0.4, m2: 1.6 })
    .webp({ quality: 96, alphaQuality: 100, effort: 6, smartSubsample: true })
    .toBuffer(),
);
console.log(`${OUT} ${w * SCALE}×${h * SCALE} (source ${w}×${h})`);
