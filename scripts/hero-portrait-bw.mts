/**
 * The black-and-white print of the Home hero portrait, baked once so the browser
 * never reads pixels. Same tone curve as docs/hero-source-reference.html: luminance,
 * a slight contrast lift, and a touch of cool in the blue channel. Alpha is kept.
 *
 *   npx tsx scripts/hero-portrait-bw.mts   (after npm run hero:portrait), then npm run images
 */
import sharp from "sharp";

const SRC = "public/images/me/hero-portrait-cutout.webp";
const OUT = "public/images/me/hero-portrait-bw-cutout.webp";

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const clamp = (v: number) => Math.min(255, Math.max(0, v));
for (let i = 0; i < data.length; i += 4) {
  const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  const l = clamp((luma - 128) * 1.12 + 128 + 6);
  data[i] = data[i + 1] = Math.round(l);
  data[i + 2] = Math.round(clamp(l * 1.01));
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .webp({ quality: 94, alphaQuality: 100, effort: 6, smartSubsample: true })
  .toFile(OUT);
console.log(`${OUT} ${info.width}×${info.height}`);
