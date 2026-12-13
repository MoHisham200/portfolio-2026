/**
 * The assistant's avatar: Mohamed's hero cut-out, cropped to the head and
 * shoulders, reduced to a 32x32 grid and ordered-dithered to four levels. The
 * browser draws it as pixels (lime + white on dark), see AssistantAvatar.tsx.
 *
 * Reads public/images/me/hero-cutout.webp (made by `npm run hero:cutout`),
 * writes src/generated/avatar.json. Runs with `npm run images`.
 */
import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const SRC = "public/images/me/hero-cutout.webp";
const OUT = "src/generated/avatar.json";
const N = 40;
// Head and shoulders in the 765x1700 cut-out (face centred).
const CROP = { left: 100, top: 0, width: 500, height: 500 };

// 4x4 Bayer matrix, 0..15.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Alpha from the cut-out; tone from a locally equalised copy (CLAHE), so the
// eyes, brows and smile survive the reduction to four levels.
const crop = () => sharp(SRC).extract(CROP);
const tone = await crop()
  .flatten({ background: "#888888" })
  .greyscale()
  .clahe({ width: 90, height: 90, maxSlope: 3 })
  .sharpen({ sigma: 5, m1: 1, m2: 6 })
  .png()
  .toBuffer();
const mask = await crop().ensureAlpha().extractChannel("alpha").resize(N, N).raw().toBuffer();
const grey = await sharp(tone).resize(N, N, { kernel: "lanczos3" }).greyscale().raw().toBuffer({ resolveWithObject: true });
const info = grey.info;
const data = Buffer.alloc(N * N * 4);
for (let i = 0; i < N * N; i++) {
  data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = grey.data[i * grey.info.channels];
  data[i * 4 + 3] = mask[i];
}

// Luminance range of the visible pixels, for a full-contrast stretch.
const lum: number[] = [];
const alpha: number[] = [];
for (let i = 0; i < N * N; i++) {
  const [r, g, b, a] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]];
  lum.push(0.2126 * r + 0.7152 * g + 0.0722 * b);
  alpha.push(a);
}
const seen = lum.filter((_, i) => alpha[i] > 100).sort((a, b) => a - b);
const lo = seen[Math.floor(seen.length * 0.1)];
const hi = seen[Math.floor(seen.length * 0.95)];

const rows: string[] = [];
for (let y = 0; y < N; y++) {
  let row = "";
  for (let x = 0; x < N; x++) {
    const i = y * N + x;
    if (alpha[i] < 100) {
      row += ".";
      continue;
    }
    const v = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo)));
    const t = 0.5 + ((BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.5) * 0.35;
    row += String(Math.min(3, Math.floor(v * 3 + t)));
  }
  rows.push(row);
}

// Where the eyes and mouth sit on the grid (measured on the cut-out), for the
// blink and the talking state.
const at = (px: number, py: number) => [
  Math.round(((px - CROP.left) / CROP.width) * N),
  Math.round(((py - CROP.top) / CROP.height) * N),
];
const [lx, eyeY] = at(193, 209);
const [rx] = at(290, 209);
const [m0, mouthY] = at(205, 298);
const [m1] = at(310, 298);

// Eyes are a pixel wide at this size and vanish in the reduction: stamp them back
// as two dark cells each, so the face reads (and has something to blink).
const stamp = (x: number, y: number, v: string) => {
  rows[y] = rows[y].slice(0, x) + v + rows[y].slice(x + 1);
};
for (const ex of [lx, rx]) {
  stamp(ex - 1, eyeY, "0");
  stamp(ex, eyeY, "0");
}

await writeFile(
  OUT,
  JSON.stringify(
    {
      size: info.width,
      rows,
      eyes: { y: eyeY, x: [lx, rx] },
      mouth: { y: mouthY, x: [m0, m1] },
    },
    null,
    2,
  ) + "\n",
);
console.log(`avatar: ${OUT} (${N}x${N})`);
