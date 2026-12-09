/**
 * "Portfolio websites as a service" showcase: captures each portfolio
 * (desktop + mobile, above the fold + full page) and writes data/showcase.json.
 *
 *   node scripts/capture-showcase.mts
 *
 * Local entries are served read-only from their folder by a tiny static server
 * on a free port; nothing is written into that folder.
 */
import { createReadStream } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { chromium } from "playwright";
import type { ShowcaseItem } from "../src/types/project.ts";
import {
  captureImages,
  desktopContext,
  dismissOverlays,
  imagePalette,
  mobileContext,
  pageBrand,
  rankColors,
  settle,
} from "./lib/capture.mts";

const ROOT = process.cwd();

type Source = {
  slug: string;
  /** Live URL, or null when the site is only local. */
  url: string | null;
  /** Folder to serve when the site is not deployed. */
  localDir?: string;
  /** Hand-written copy; colours and fonts come from the page. */
  name: string;
  profession: string;
  description: string;
};

const SOURCES: Source[] = [
  {
    slug: "radwa-portfolio",
    url: "https://mohisham200.github.io/radwa-portfolio/",
    name: "Radwa Salah",
    profession: "Social Media Specialist & Content Creator",
    description:
      "A broadcast-themed portfolio for a social media specialist: a retro TV set, news-style headlines, and sections for her work and results.",
  },
  {
    slug: "nabil-portfolio",
    url: null,
    localDir: path.resolve(ROOT, "../nabil-portfolio"),
    name: "Nabil Ahmed",
    profession: "IT & Network Support Specialist",
    description:
      "A dark, network-themed one-page portfolio for an IT support specialist, with a live terminal, a network diagram and before/after project photos.",
  },
];

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2",
  ".woff": "font/woff", ".ico": "image/x-icon", ".pdf": "application/pdf", ".mp4": "video/mp4",
};

/** Read-only static server on a free port (port 0). */
async function serve(dir: string): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer(async (req, res) => {
    try {
      const rel = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
      let file = path.join(dir, rel);
      if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
      if ((await stat(file).catch(() => null))?.isDirectory()) file = path.join(file, "index.html");
      if (!(await stat(file).catch(() => null))) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream" });
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(500).end();
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise((r) => server.close(() => r())) };
}

async function main() {
  const prev: ShowcaseItem[] = JSON.parse(
    await readFile(path.join(ROOT, "data/showcase.json"), "utf8").catch(() => "[]"),
  );
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const items: ShowcaseItem[] = [];

  for (const src of SOURCES) {
    const server = src.url ? null : await serve(src.localDir!);
    const target = src.url ?? server!.url;
    console.log(`[${src.slug}] ${target}`);
    const dctx = await desktopContext(browser);
    const mctx = await mobileContext(browser);
    try {
      const desktop = await dctx.newPage();
      const errors: string[] = [];
      desktop.on("pageerror", (e) => errors.push(e.message));
      await desktop.goto(target, { waitUntil: "domcontentloaded", timeout: 45000 });
      await settle(desktop);
      // Let the intro/entrance animations finish before the first frame.
      await desktop.waitForTimeout(2500);
      await dismissOverlays(desktop);

      const info = await desktop.evaluate(() => ({
        title: document.title,
        h1: (document.querySelector("h1") as HTMLElement | null)?.innerText.replace(/\s+/g, " ").trim() ?? "",
        description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? "",
      }));

      const brand = await pageBrand(desktop);
      const candidates = [...brand.colors];
      for (const p of await imagePalette(await desktop.screenshot({ type: "png" }), 6)) {
        candidates.push({ hex: p.hex, weight: 4 * p.share });
      }

      const mobile = await mctx.newPage();
      await mobile.goto(target, { waitUntil: "domcontentloaded", timeout: 45000 });
      await settle(mobile);
      await mobile.waitForTimeout(2500);
      await dismissOverlays(mobile);

      const images = await captureImages(desktop, mobile, path.join(ROOT, "public"), "showcase", src.slug);
      const old = prev.find((p) => p.slug === src.slug);
      items.push({
        slug: src.slug,
        name: src.name || old?.name || info.title,
        profession: src.profession || old?.profession || "",
        url: src.url,
        description: src.description || old?.description || info.description,
        brand: { colors: rankColors(candidates, 4), fonts: brand.fonts },
        images,
        // Filled by scripts/build-work-data.mts.
        thumbs: old?.thumbs ?? { desktop: "", desktopFull: "", mobile: "" },
      });
      console.log(`  title: ${info.title}\n  h1: ${info.h1}\n  meta: ${info.description}`);
      console.log(`  colors: ${rankColors(candidates, 4).join(" ")}  fonts: ${brand.fonts.join(", ")}`);
      if (errors.length) console.log(`  page errors: ${errors.join(" | ")}`);
    } finally {
      await dctx.close();
      await mctx.close();
      await server?.close();
    }
  }

  await browser.close();
  await writeFile(path.join(ROOT, "data/showcase.json"), JSON.stringify(items, null, 2) + "\n");
  console.log(`\nWrote ${items.length} showcase item(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
