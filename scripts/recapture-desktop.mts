/**
 * Re-capture one project's desktop shots at a different viewport width, for
 * sites whose layout breaks at 1440 (e.g. a hero that overflows).
 *
 *   node scripts/recapture-desktop.mts <slug> <width> [--out <dir>]
 *
 * Writes desktop.webp + desktop-full.webp into public/projects/<slug>/ (or
 * --out, to compare candidates before replacing the originals).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";
import type { ProjectsFile } from "../src/types/project.ts";
import { DESKTOP_UA, dismissOverlays, primeLazy, settle } from "./lib/capture.mts";

const [slug, widthArg] = process.argv.slice(2);
const outIdx = process.argv.indexOf("--out");
const width = Number(widthArg);
if (!slug || !width) throw new Error("usage: recapture-desktop.mts <slug> <width> [--out <dir>]");

const data: ProjectsFile = JSON.parse(await readFile("data/projects.json", "utf8"));
const project = Object.values(data.platforms).flat().find((p) => p.slug === slug);
if (!project) throw new Error(`unknown slug ${slug}`);

const dir = outIdx > 0 ? process.argv[outIdx + 1] : path.join("public/projects", slug);
const height = Math.round((width * 900) / 1440);
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const page = await browser.newPage({ viewport: { width, height }, userAgent: DESKTOP_UA, locale: "ar-SA" });
await page.goto(project.url, { waitUntil: "domcontentloaded", timeout: 90000 });
await settle(page);
await dismissOverlays(page);
await page.waitForTimeout(3000);

const webp = (buf: Buffer, q: number) => sharp(buf).webp({ quality: q, effort: 5 }).toBuffer();
await sharp(await webp(await page.screenshot(), 82)).toFile(path.join(dir, "desktop.webp"));
await primeLazy(page, 9000);
await dismissOverlays(page);
const full = await page.screenshot({
  fullPage: true,
  clip: { x: 0, y: 0, width, height: Math.min(9000, await page.evaluate(() => document.documentElement.scrollHeight)) },
});
await sharp(await webp(full, 70)).toFile(path.join(dir, "desktop-full.webp"));
await browser.close();
console.log(`${slug}: desktop at ${width}x${height} -> ${dir}`);
