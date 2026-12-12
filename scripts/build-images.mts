/**
 * Build-time image pipeline (replaces the Next image optimizer).
 *
 * For every WebP under public/images, public/projects and public/showcase it writes
 * resized AVIF + WebP variants to public/_img/<same path>/<width>.<format> and records
 * the source size (and, for photographs, a tiny blur placeholder) in
 * src/generated/images.json, which <Img> reads to build srcsets, width/height and the
 * blur. Which widths and formats exist is decided by src/lib/image-rules.ts, shared
 * with <Img>. Incremental: a variant is only encoded when it is missing or older than
 * its source, so a re-run costs a second or two.
 *
 *   npm run images            (also runs before dev and build)
 *   npm run images -- --force (re-encode everything)
 */
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { formatsFor, variantUrl, variantWidths, type ImageEntry } from "../src/lib/image-rules.ts";

const PUBLIC = "public";
const MANIFEST = path.join("src", "generated", "images.json");
const ROOTS = ["images", "projects", "showcase"];
const FORCE = process.argv.includes("--force");

/*
 * WebP 85 (screenshots) / 90 (photographs). AVIF's quality scale is not WebP's: at
 * the same number it is 1.5-2x heavier. These AVIF values were picked to match the
 * WebP ones by PSNR on our own images (65 ~ WebP 85, 72 ~ WebP 90) while being
 * 25-30% smaller.
 */
const QUALITY = { ui: { webp: 85, avif: 65 }, photo: { webp: 90, avif: 72 }, cutout: { webp: 95, avif: 84 } };

/** The listing hover-scroll image is already sized for its slot and used as a plain <img>. */
const isSkipped = (src: string) => /-full-800\.webp$/.test(src);
/** Photographs of people get a higher quality and a blur placeholder. */
const isPhoto = (src: string) => src.startsWith("/images/");
/** Transparent cut-outs: the highest quality (they are small and sit on top of everything), no blur. */
const isCutout = (src: string) => /-cutout\.webp$/.test(src);

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const out: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (e.name.endsWith(".webp")) out.push(full);
  }
  return out;
}

async function stale(src: string, out: string) {
  if (FORCE) return true;
  const [a, b] = await Promise.all([stat(src), stat(out).catch(() => null)]);
  return !b || a.mtimeMs > b.mtimeMs;
}

/** Same blur Next used: a tiny image inside an SVG with a Gaussian blur, so it never looks blocky. */
async function blur(file: string, w: number, h: number) {
  const tiny = await sharp(file).resize(10).webp({ quality: 50 }).toBuffer();
  const href = `data:image/webp;base64,${tiny.toString("base64")}`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='20'/><feColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/><feFlood x='0' y='0' width='100%' height='100%'/><feComposite operator='out' in='s'/><feComposite in2='SourceGraphic'/><feGaussianBlur stdDeviation='20'/></filter><image width='100%' height='100%' x='0' y='0' preserveAspectRatio='none' style='filter: url(#b);' href='${href}'/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

let encoded = 0;

async function processOne(file: string): Promise<[string, ImageEntry] | null> {
  const src = `/${path.relative(PUBLIC, file).split(path.sep).join("/")}`;
  if (isSkipped(src)) return null;
  const meta = await sharp(file).metadata();
  const w = meta.width!;
  const h = meta.height!;
  const q = isCutout(src) ? QUALITY.cutout : isPhoto(src) ? QUALITY.photo : QUALITY.ui;

  for (const width of variantWidths(w)) {
    for (const format of formatsFor(src)) {
      const out = path.join(PUBLIC, variantUrl(src, width, format));
      if (!(await stale(file, out))) continue;
      await mkdir(path.dirname(out), { recursive: true });
      const pipeline = sharp(file).resize(width === w ? undefined : width);
      if (format === "avif") await pipeline.avif({ quality: q.avif, effort: 3 }).toFile(out);
      else await pipeline.webp({ quality: q.webp, alphaQuality: 100, effort: 5 }).toFile(out);
      encoded++;
    }
  }
  return [src, isPhoto(src) && !isCutout(src) ? [w, h, await blur(file, w, h)] : [w, h]];
}

const started = performance.now();
const files = (await Promise.all(ROOTS.map((r) => walk(path.join(PUBLIC, r))))).flat().sort();

// A small worker pool: sharp is already multi-threaded per image, so a few at a time is enough.
const results: ([string, ImageEntry] | null)[] = [];
let next = 0;
const workers = Array.from({ length: Math.max(2, Math.min(6, Math.floor(availableParallelism() / 2))) }, async () => {
  while (next < files.length) {
    const i = next++;
    results[i] = await processOne(files[i]);
  }
});
await Promise.all(workers);

// One image per line: small diffs when a project is re-captured.
const lines = results
  .filter((r): r is [string, ImageEntry] => r !== null)
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
await mkdir(path.dirname(MANIFEST), { recursive: true });
await writeFile(MANIFEST, `{\n${lines.join(",\n")}\n}\n`);

const secs = ((performance.now() - started) / 1000).toFixed(1);
console.log(`images: ${lines.length} sources, ${encoded} variants encoded in ${secs}s`);
