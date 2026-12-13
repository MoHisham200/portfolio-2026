/**
 * The About page's "2,000+" is drawn out of tiny screenshots of real projects.
 * This packs the top of every project's desktop thumbnail into one small sprite
 * sheet (public/_img/about/mosaic.webp, git-ignored) plus its tile count, so the
 * page loads one ~30 KB picture instead of dozens. The sheet holds every tile
 * twice: in greys, and (the lower half) washed in the site's lime.
 *
 *   tsx scripts/mosaic-atlas.mts   (runs after `npm run images`)
 */
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import data from "../data/projects.json" with { type: "json" };

const TILE_W = 48;
const TILE_H = 30;
const COLS = 8;
const OUT_DIR = path.join("public", "_img", "about");
const OUT = path.join(OUT_DIR, "mosaic.webp");

type Entry = { thumbs: { desktop: string } };
const shots = Object.values(data.platforms as Record<string, Entry[]>)
  .flat()
  .map((p) => path.join("public", p.thumbs.desktop));

async function newest(files: string[]) {
  const times = await Promise.all(files.map((f) => stat(f).then((s) => s.mtimeMs).catch(() => 0)));
  const own = await Promise.all(["data/projects.json", "scripts/mosaic-atlas.mts"].map((f) => stat(f)));
  return Math.max(...times, ...own.map((s) => s.mtimeMs));
}

const outTime = await stat(OUT).then((s) => s.mtimeMs).catch(() => 0);
if (outTime && outTime >= (await newest(shots))) {
  console.log("mosaic atlas: up to date");
} else {
  const rows = Math.ceil(shots.length / COLS);
  // Greys with the blacks lifted, so a dark shop still reads as part of the figure.
  const tiles = await Promise.all(
    shots.map((file) =>
      sharp(file)
        .resize(TILE_W, TILE_H, { fit: "cover", position: "top", kernel: "lanczos3" })
        .grayscale()
        .linear(0.72, 62)
        .toColourspace("srgb")
        .png()
        .toBuffer(),
    ),
  );
  const lit = await Promise.all(tiles.map((t) => sharp(t).linear([0.8, 1.05, 0.47], [28, 36, 16]).png().toBuffer()));
  const place = (list: Buffer[], top: number) =>
    list.map((input, i) => ({ input, left: (i % COLS) * TILE_W, top: top + Math.floor(i / COLS) * TILE_H }));
  await mkdir(OUT_DIR, { recursive: true });
  await sharp({
    create: { width: COLS * TILE_W, height: rows * 2 * TILE_H, channels: 3, background: "#0b0c0b" },
  })
    .composite([...place(tiles, 0), ...place(lit, rows * TILE_H)])
    .webp({ quality: 82 })
    .toFile(OUT);
  await writeFile(
    path.join("src", "generated", "mosaic.json"),
    `${JSON.stringify({ src: "/_img/about/mosaic.webp", tileW: TILE_W, tileH: TILE_H, cols: COLS, rows, count: shots.length }, null, 2)}\n`,
  );
  console.log(`mosaic atlas: ${shots.length} tiles -> ${OUT}`);
}
