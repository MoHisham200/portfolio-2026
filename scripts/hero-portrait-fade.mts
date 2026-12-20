/*
 * The hero portrait's soft foot, baked into the alpha of two new files. A CSS mask
 * on an image that scales with the scroll is re-rasterised every frame.
 *
 *   npx tsx scripts/hero-portrait-fade.mts   (after hero:portrait and hero-portrait-bw), then npm run images
 *
 * Same ramp as the old mask: opaque to 80% of the height, gone at the foot. The
 * sources are only read. Lossless, so the variants are encoded from the same pixels.
 */
import sharp from "sharp";

const FILES = ["hero-portrait-cutout", "hero-portrait-bw-cutout"];
const FROM = 0.8;

for (const name of FILES) {
  const src = `public/images/me/${name}.webp`;
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  for (let y = Math.floor(H * FROM); y < H; y++) {
    const keep = Math.min(1, Math.max(0, (1 - (y + 0.5) / H) / (1 - FROM)));
    for (let x = 0; x < W; x++) data[(y * W + x) * 4 + 3] = Math.round(data[(y * W + x) * 4 + 3] * keep);
  }
  const out = src.replace("-cutout", "-fade-cutout");
  await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(out);
  console.log(out);
}
