/*
 * Removes the background from the portraits in raw/ (read only) and writes
 * full-resolution PNG cut-outs to .cache/cutouts/ for scripts/photos.mts.
 *
 *   node scripts/cutout.mts
 *
 * "medium" is the largest model the Node package ships. The package is AGPL and
 * a devDependency only: it runs here, on this machine, and is never bundled.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { removeBackground } from "@imgly/background-removal-node";
import { shots, rawPath } from "./lib/photo-shots.mts";

const out = ".cache/cutouts";
await mkdir(out, { recursive: true });

for (const shot of shots.filter((s) => s.grade === "mask")) {
  const input = new Blob([await readFile(rawPath(shot))], { type: "image/jpeg" });
  const result = await removeBackground(input, { model: "medium", output: { format: "image/png" } });
  await writeFile(`${out}/${shot.id}.png`, Buffer.from(await result.arrayBuffer()));
  console.log(`cut out ${shot.id}`);
}
