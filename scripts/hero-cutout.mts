/*
 * The Home hero portrait: the studio photo (black T-shirt, hands in pockets) with
 * its background removed, in full colour, graded for the dark page.
 *
 *   npm run hero:cutout
 *
 * raw/ is read only. The matte comes from @imgly/background-removal-node with the
 * largest model the Node package ships ("medium"), cached in .cache/cutouts so a
 * re-grade does not re-run the model. The package is AGPL and a devDependency
 * only: it runs here and is never bundled.
 *
 * Writes public/images/me/hero-cutout.webp (the master, at the source's own pixels,
 * never upscaled). `npm run images` makes the AVIF + WebP widths from it.
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import sharp from "sharp";
import { removeBackground } from "@imgly/background-removal-node";

const RAW = "raw/WhatsApp Image 2026-12-09 at 9.05.22 PM (1).jpeg";
const CACHE = ".cache/cutouts/hero-studio.png";
const OUT = "public/images/me/hero-cutout.webp";
const MAX_H = 1700; // never shown taller than this on a 2x screen
const FORCE = process.argv.includes("--force");

await mkdir(".cache/cutouts", { recursive: true });
const cached = await access(CACHE).then(() => true, () => false);
if (FORCE || !cached) {
  const input = new Blob([await readFile(RAW)], { type: "image/jpeg" });
  const result = await removeBackground(input, { model: "medium", output: { format: "image/png", quality: 1 } });
  await writeFile(CACHE, Buffer.from(await result.arrayBuffer()));
  console.log("matte: model run");
}

const { data: matte, info } = await sharp(CACHE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// The figure's box, from the matte.
let top = H, left = W, right = 0, bottom = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (matte[(y * W + x) * 4 + 3] > 128) {
      if (y < top) top = y;
      if (y > bottom) bottom = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
const pad = 16;
const box = {
  left: Math.max(0, left - pad),
  top: Math.max(0, top - pad),
  width: 0,
  height: 0,
};
box.width = Math.min(W, right + pad) - box.left;
box.height = Math.min(H, bottom + 1) - box.top;
const w = box.width;
const h = box.height;

// Colour from the original photo (the matte file's colour is re-encoded), alpha from the matte.
const rgb = await sharp(RAW).rotate().extract(box).removeAlpha().toColourspace("srgb").raw().toBuffer();
const alpha = new Float32Array(w * h);
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) alpha[y * w + x] = matte[((y + box.top) * W + x + box.left) * 4 + 3] / 255;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/** 3x3 pass over one plane: "min" chokes the edge by 1px, "mean" feathers it. */
function pass(src: Float32Array, mode: "min" | "mean") {
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let min = 1, sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const a = src[yy * w + xx];
          if (a < min) min = a;
          sum += a;
          n++;
        }
      out[y * w + x] = mode === "min" ? min : sum / n;
    }
  return out;
}
const tight = alpha.map((a) => smooth(0.12, 0.92, a));
const edge = pass(pass(tight, "min"), "mean");

/*
 * Grade. The curtain throws hard red light on one side. Skin keeps its warmth; only
 * red far above green is pulled back, more strongly near the edge, where it is
 * spill and not the person's own colour.
 */
const depth = (() => {
  // 0 at the silhouette's edge, 1 about 24px inside it.
  let a: Float32Array = edge.map((v) => (v > 0.95 ? 1 : 0));
  const R = 24;
  const tmp = new Float32Array(a.length);
  const out = new Float32Array(a.length);
  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let x = -R; x < w; x++) {
      if (x + R < w) sum += a[y * w + x + R];
      if (x - R - 1 >= 0) sum -= a[y * w + x - R - 1];
      if (x >= 0) tmp[y * w + x] = sum / (2 * R + 1);
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -R; y < h; y++) {
      if (y + R < h) sum += tmp[(y + R) * w + x];
      if (y - R - 1 >= 0) sum -= tmp[(y - R - 1) * w + x];
      if (y >= 0) out[y * w + x] = sum / (2 * R + 1);
    }
  }
  a = out;
  return a.map((v) => smooth(0.5, 0.95, v));
})();

const px = Buffer.alloc(w * h * 4);
for (let p = 0; p < w * h; p++) {
  let r = rgb[p * 3], g = rgb[p * 3 + 1], b = rgb[p * 3 + 2];
  const inside = depth[p];
  // Spill: allow red up to `limit` x green, keep a fraction of the rest.
  const limit = 1.18 + 0.27 * inside;
  const keep = 0.08 + 0.17 * inside;
  const max = Math.max(g, b) * limit + 6;
  if (r > max) {
    const cut = (r - max) * (1 - keep);
    r -= cut;
    g += cut * 0.22; // give the lost luminance back
    b += cut * 0.16;
  }
  // Lift the midtones and add a touch of contrast; black and white stay put.
  const tone = (v: number) => {
    const t = Math.pow(clamp(v) / 255, 0.9);
    return 255 * (t + 0.12 * (t * t * (3 - 2 * t) - t));
  };
  px[p * 4] = Math.round(tone(r));
  px[p * 4 + 1] = Math.round(tone(g));
  px[p * 4 + 2] = Math.round(tone(b));
  px[p * 4 + 3] = Math.round(255 * edge[p]);
}

// See-through pixels still carry the curtain's red: give them the colour of the
// solid figure next to them (mean of opaque neighbours within 4px).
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

const out = await sharp(px, { raw: { width: w, height: h, channels: 4 } })
  .resize({ height: Math.min(MAX_H, h), kernel: "lanczos3" })
  .sharpen({ sigma: 0.6, m1: 0.3, m2: 1.2 })
  .webp({ quality: 94, alphaQuality: 100, effort: 6, smartSubsample: true })
  .toBuffer();
await writeFile(OUT, out);
const meta = await sharp(out).metadata();
console.log(`${OUT} ${meta.width}×${meta.height} (figure ${w}×${h} in the source)`);

// A tiny see-through placeholder, inlined into the hero until the portrait arrives.
const tiny = await sharp(out).resize(18).webp({ quality: 40, alphaQuality: 50 }).toBuffer();
await writeFile("src/generated/hero-blur.json", JSON.stringify(`data:image/webp;base64,${tiny.toString("base64")}`) + "\n");
