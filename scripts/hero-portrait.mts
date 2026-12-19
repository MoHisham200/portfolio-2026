/*
 * The Home hero portrait, from the camera original (arms crossed, red curtain):
 * waist-up crop, background removed, the curtain's red cast taken out of skin and
 * clothes, soft contrast and a little clarity. Colour, never black and white. The
 * rim light and vignette are NOT baked in: the page draws them (styles/hero.css).
 *
 *   npm run hero:portrait          (--force re-runs the matting model)
 *
 * raw/ is read only. Writes public/images/me/hero-portrait-cutout.webp (never upscaled)
 * and a tiny see-through placeholder, src/generated/hero-blur.json. `npm run images`
 * makes the AVIF + WebP widths. The model (@imgly/background-removal-node,
 * "medium", the largest the Node package ships) is AGPL and a devDependency only:
 * it runs here and is never bundled.
 */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { removeBackground } from "@imgly/background-removal-node";

const RAW = "raw/DSC09204.JPG";
/** In the upright 4128x6192 frame: hair to just under the hem, arms inside. */
const CROP = { left: 560, top: 900, width: 3000, height: 4750 };
const HEIGHT = 2000;
const CROPPED = ".cache/cutouts/portrait-crop.png";
const MATTE = ".cache/cutouts/portrait-matte.png";
const OUT = "public/images/me/hero-portrait-cutout.webp";
const FORCE = process.argv.includes("--force");
const exists = (f: string) => access(f).then(() => true, () => false);

await mkdir(".cache/cutouts", { recursive: true });
if (FORCE || !(await exists(MATTE))) {
  await sharp(RAW).rotate().extract(CROP).resize({ height: HEIGHT, kernel: "lanczos3" }).removeAlpha().png().toFile(CROPPED);
  const input = new Blob([await readFile(CROPPED)], { type: "image/png" });
  const result = await removeBackground(input, { model: "medium", output: { format: "image/png", quality: 1 } });
  await writeFile(MATTE, Buffer.from(await result.arrayBuffer()));
  console.log("matte: model run");
}

const { data: rgb, info } = await sharp(CROPPED).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const matte = await sharp(MATTE).ensureAlpha().extractChannel(3).raw().toBuffer();

const clamp = (v: number, a = 0, b = 255) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** 3x3 pass over one plane: "min" chokes the edge by 1px, "mean" feathers it. */
function pass(src: Float32Array, mode: "min" | "mean") {
  const out = new Float32Array(src.length);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let min = 1, sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const a = src[yy * W + xx];
          if (a < min) min = a;
          sum += a;
          n++;
        }
      out[y * W + x] = mode === "min" ? min : sum / n;
    }
  return out;
}

const alpha = new Float32Array(W * H);
for (let p = 0; p < W * H; p++) alpha[p] = smooth(0.1, 0.9, matte[p] / 255);
const edge = pass(pass(alpha, "min"), "mean");

/*
 * Curtain light: the right side of the face, neck and arm is lit red. Where red runs
 * far ahead of green (beyond what skin does), pull it back to the skin ratio and hand
 * a little of the lost light to green and blue, so the cheek does not go dull.
 */
const graded = Buffer.alloc(W * H * 3);
for (let p = 0; p < W * H; p++) {
  let r = rgb[p * 3], g = rgb[p * 3 + 1], b = rgb[p * 3 + 2];
  const limit = Math.max(g, b) * 1.42 + 6;
  if (r > limit) {
    const over = r - limit;
    r = limit + over * 0.1;
    g = g + over * 0.16;
    b = b + over * 0.1;
  }
  // Soft contrast: a gentle S around the middle, with the shadows lifted a touch.
  const tone = (v: number) => {
    const t = Math.pow(clamp(v) / 255, 0.93);
    return 255 * (t + 0.12 * (t * t * (3 - 2 * t) - t));
  };
  graded[p * 3] = Math.round(tone(r));
  graded[p * 3 + 1] = Math.round(tone(g));
  graded[p * 3 + 2] = Math.round(tone(b));
}

// Clarity: local contrast (a wide, weak unsharp mask), then edge sharpening.
const clear = await sharp(graded, { raw: { width: W, height: H, channels: 3 } })
  .sharpen({ sigma: 9, m1: 0.35, m2: 0.35 })
  .sharpen({ sigma: 0.6, m1: 0.3, m2: 1 })
  .raw()
  .toBuffer();

const px = Buffer.alloc(W * H * 4);
for (let p = 0; p < W * H; p++) {
  px[p * 4] = clear[p * 3];
  px[p * 4 + 1] = clear[p * 3 + 1];
  px[p * 4 + 2] = clear[p * 3 + 2];
  // The foot of the crop fades out in the file itself: a CSS mask here costs a GPU
  // surface on every scroll frame.
  px[p * 4 + 3] = Math.round(255 * edge[p] * (1 - smooth(0.74, 0.99, Math.floor(p / W) / H)));
}

// Half see-through pixels still carry curtain colour: give them the colour of the
// solid figure next to them (mean of opaque neighbours within 6px).
const solid = Buffer.from(px);
const R = 6;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (solid[i + 3] === 0 || solid[i + 3] > 246) continue;
    let r = 0, g = 0, b = 0, n = 0;
    for (let dy = -R; dy <= R; dy++)
      for (let dx = -R; dx <= R; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = (yy * W + xx) * 4;
        if (solid[j + 3] > 246) {
          r += solid[j]; g += solid[j + 1]; b += solid[j + 2]; n++;
        }
      }
    if (n) {
      px[i] = Math.round(r / n);
      px[i + 1] = Math.round(g / n);
      px[i + 2] = Math.round(b / n);
    }
  }

// Trim to the figure (16px of air at the sides and top; the bottom stays the crop's).
let top = H, left = W, right = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (px[(y * W + x) * 4 + 3] > 128) {
      if (y < top) top = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
const box = { left: Math.max(0, left - 16), top: Math.max(0, top - 16), width: 0, height: 0 };
box.width = Math.min(W, right + 16) - box.left;
box.height = H - box.top;

const out = await sharp(px, { raw: { width: W, height: H, channels: 4 } })
  .extract(box)
  .webp({ quality: 94, alphaQuality: 100, effort: 6, smartSubsample: true })
  .toBuffer();
await writeFile(OUT, out);
console.log(`${OUT} ${box.width}×${box.height}`);

// The rim light's shape: the figure minus itself shifted 14px, so only the right-hand
// edge is left. Its colour is a token, painted by the page through this one mask.
const { data: cut, info: c } = await sharp(out).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const rim = Buffer.alloc(c.width * c.height * 4, 255);
for (let y = 0; y < c.height; y++)
  for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4;
    const shifted = x + 14 < c.width ? cut[i + 14 * 4 + 3] : 0;
    rim[i + 3] = Math.round((cut[i + 3] * (255 - shifted)) / 255);
  }
const rimFile = await sharp(rim, { raw: { width: c.width, height: c.height, channels: 4 } }).png().toBuffer();
await sharp(rimFile).resize({ width: 510 }).webp({ quality: 70, alphaQuality: 80 }).toFile("public/images/me/hero-rim-cutout.webp");

const tiny = await sharp(out).resize(20).webp({ quality: 40, alphaQuality: 50 }).toBuffer();
await writeFile("src/generated/hero-blur.json", JSON.stringify(`data:image/webp;base64,${tiny.toString("base64")}`) + "\n");

// Review sheets (git-ignored): the whole figure and 200% edge crops, on the page ground.
await mkdir("docs/qa/v2-15", { recursive: true });
const ground = "#0b0c0b";
await sharp(out).flatten({ background: ground }).resize({ height: 1200 }).jpeg({ quality: 90 }).toFile("docs/qa/v2-15/portrait-cut.jpg");
const flat = await sharp(out).flatten({ background: "#8a8f88" }).png().toBuffer();
const crops = [
  { left: Math.round(box.width * 0.22), top: 0 }, // hair
  { left: box.width - 420, top: Math.round(box.height * 0.6) }, // right sleeve and arm
  { left: 0, top: Math.round(box.height * 0.6) }, // left arm
];
const tiles = await Promise.all(
  crops.map((c) => sharp(flat).extract({ ...c, width: 420, height: 420 }).resize(840, 840, { kernel: "nearest" }).png().toBuffer()),
);
await sharp({ create: { width: 2540, height: 840, channels: 3, background: ground } })
  .composite(tiles.map((input, i) => ({ input, left: i * 850, top: 0 })))
  .jpeg({ quality: 88 })
  .toFile("docs/qa/v2-15/portrait-edges.jpg");
