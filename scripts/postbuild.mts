/**
 * Runs after `react-router build`. Writes the files Next used to generate from
 * src/app/{sitemap,robots,manifest}.ts into the static output, inlines the CSS into
 * every page (as Next's inlineCss did), and makes the prerendered /404 page the
 * host's 404.html. Then lists every prerendered page.
 *
 * The site URL comes from VITE_SITE_URL (.env files or the environment), the same
 * value the pages were built with.
 */
import { copyFile, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadEnv } from "vite";
import projectsFile from "../data/projects.json" with { type: "json" };
import { nav, site } from "../src/lib/site.ts";

const OUT = path.join("build", "client");
const env = loadEnv("production", process.cwd(), "VITE_");
const SITE_URL = (env.VITE_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const NAV = nav.map((n) => n.href as string);

const url = (p: string) => new URL(p, SITE_URL).toString();
const slugs = Object.values((projectsFile as { platforms: Record<string, { slug: string }[]> }).platforms)
  .flat()
  .map((p) => p.slug);

// sitemap.xml: no lastmod (pages change rarely), same priorities as before.
const entries = [
  ...NAV.map((p) => ({ loc: url(p), freq: "monthly", priority: p === "/" ? 1 : p === "/work" ? 0.9 : 0.7 })),
  ...slugs.map((s) => ({ loc: url(`/work/${s}`), freq: "yearly", priority: 0.6 })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `<url>\n<loc>${e.loc}</loc>\n<changefreq>${e.freq}</changefreq>\n<priority>${e.priority}</priority>\n</url>`).join("\n")}
</urlset>
`;

const robots = `User-Agent: *
Allow: /

Host: ${SITE_URL}
Sitemap: ${url("/sitemap.xml")}
`;

const manifest = {
  name: `${site.name} — ${site.role}`,
  short_name: "MH",
  description: site.description,
  start_url: "/",
  display: "standalone",
  background_color: "#0B0C0B",
  theme_color: "#0B0C0B",
  icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }],
};

await writeFile(path.join(OUT, "sitemap.xml"), sitemap);
await writeFile(path.join(OUT, "robots.txt"), robots);
await writeFile(path.join(OUT, "manifest.webmanifest"), `${JSON.stringify(manifest)}\n`);

// Report: every prerendered page, so a missing route is obvious in the build log.
async function pages(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && e.name !== "assets" && e.name !== "_img") out.push(...(await pages(full)));
    else if (e.name.endsWith(".html")) out.push(full);
  }
  return out;
}

/*
 * Inline the stylesheet. The CSS is small and most visits are first visits, so the
 * first paint should not wait for a second request. The <link> React renders stays
 * (so hydration finds the node it expects) but with media="not all": it no longer
 * blocks rendering and never applies. React 19 hydration skips the extra <style> in
 * <head> and does not patch attributes, so client navigation is unaffected.
 *
 * Scripts keep React Router's default (high) preload priority. Tried low, as Next
 * had it: first paint got earlier, but hydration then landed after it and Lighthouse
 * mobile TBT on /work rose from ~100ms to 600-900ms (score 75 -> 60-65).
 */
const cssCache = new Map<string, string>();
async function inlineCss(file: string) {
  let html = await readFile(file, "utf8");
  for (const [tag, href] of [...html.matchAll(/<link rel="stylesheet" href="(\/assets\/[^"]+\.css)"\/>/g)]) {
    if (!cssCache.has(href)) cssCache.set(href, (await readFile(path.join(OUT, href), "utf8")).replace(/<\/style/gi, "<\\/style"));
    html = html.replace(tag, `<style data-href="${href}">${cssCache.get(href)}</style><link rel="stylesheet" href="${href}" media="not all"/>`);
  }
  await writeFile(file, html);
}
const prerendered = (await pages(OUT)).filter((f) => !f.endsWith("404.html"));
await Promise.all(prerendered.map(inlineCss));
await copyFile(path.join(OUT, "404", "index.html"), path.join(OUT, "404.html"));

const html = await pages(OUT);
const sizes = await Promise.all(html.map(async (f) => (await stat(f)).size));
console.log(`\npostbuild: CSS inlined, sitemap.xml (${entries.length} urls), robots.txt, manifest.webmanifest, 404.html for ${SITE_URL}`);
console.log(`prerendered ${html.length} HTML files:`);
html
  .map((f, i) => `  ${path.relative(OUT, f).split(path.sep).join("/")}  ${(sizes[i] / 1024).toFixed(1)} KB`)
  .sort()
  .forEach((l) => console.log(l));
