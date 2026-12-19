/**
 * Finalises the Work data after a scrape (or after editing overrides):
 *  - applies data/project-overrides.json (names, Arabic names, copy, delivered),
 *  - fills `delivered` from the platform when no override gives it,
 *  - writes listing thumbnails (800px desktop, 400px mobile) and a 1200x630
 *    Open Graph JPEG per project, and thumbnails for the showcase.
 *
 *   npm run build:work
 */
import { readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Project, ProjectThumbs, ProjectsFile, ShowcaseItem } from "../src/types/project.ts";

const PUBLIC = "public";
/** Height cap for the hover-scroll image: enough for several screens, light to load. */
const FULL_THUMB_MAX_H = 3600;

type Override = Partial<
  Pick<Project, "name" | "nameAr" | "description" | "delivered" | "industry" | "country" | "language" | "platform" | "categories" | "year">
>;

const file = (p: string) => path.join(PUBLIC, p.replace(/^\//, ""));

async function newer(src: string, out: string): Promise<boolean> {
  const [a, b] = await Promise.all([stat(src).catch(() => null), stat(out).catch(() => null)]);
  return !!a && (!b || a.mtimeMs > b.mtimeMs);
}

async function resize(src: string, out: string, width: number, maxH?: number, quality = 74) {
  if (!(await newer(file(src), file(out)))) return;
  let img = sharp(file(src)).resize({ width, withoutEnlargement: true });
  if (maxH) {
    const buf = await img.toBuffer();
    const meta = await sharp(buf).metadata();
    img = sharp(buf).extract({ left: 0, top: 0, width: meta.width!, height: Math.min(meta.height!, maxH) });
  }
  await img.webp({ quality, effort: 5, smartSubsample: true }).toFile(file(out));
}

async function og(src: string, out: string) {
  if (!(await newer(file(src), file(out)))) return;
  await sharp(file(src))
    .resize(1200, 630, { fit: "cover", position: "top" })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(file(out));
}

async function thumbsFor(dir: string, images: { desktop: string; desktopFull: string; mobile: string }): Promise<ProjectThumbs> {
  const t: ProjectThumbs = {
    desktop: `${dir}/desktop-800.webp`,
    desktopFull: `${dir}/desktop-full-800.webp`,
    mobile: `${dir}/mobile-400.webp`,
  };
  await resize(images.desktop, t.desktop, 800);
  await resize(images.desktopFull, t.desktopFull, 800, FULL_THUMB_MAX_H, 66);
  await resize(images.mobile, t.mobile, 400);
  return t;
}

function defaultDelivered(p: Project): string[] {
  const rtl = p.language.startsWith("ar") ? "Arabic RTL layout" : "English storefront";
  switch (p.platform) {
    case "salla":
      return ["Salla store setup", "Theme customisation", "Mobile-first storefront", rtl];
    case "zid":
      return ["Zid store setup", "Theme customisation", "Mobile-first storefront", rtl];
    case "shopify":
      return ["Shopify store setup", "Theme customisation", "Responsive storefront", rtl];
    case "wordpress":
      return p.platformDetail === "WooCommerce"
        ? ["WordPress & WooCommerce build", "Custom page design", "Responsive layout", rtl]
        : ["WordPress site build", "Custom page design", "Responsive layout", rtl];
    case "easyorder":
      return ["EasyOrder store setup", "Theme customisation", "Mobile-first storefront", rtl];
    case "rekaz":
      return ["Rekaz site setup", "Theme customisation", "Responsive layout", rtl];
    default:
      return ["Custom build", "Responsive layout", rtl];
  }
}

const data: ProjectsFile = JSON.parse(await readFile("data/projects.json", "utf8"));
const overrides: Record<string, Override> = JSON.parse(await readFile("data/project-overrides.json", "utf8"));

for (const [platform, list] of Object.entries(data.platforms)) {
  const out: Project[] = [];
  for (const raw of list) {
    const o = overrides[raw.slug] ?? {};
    const p: Project = { ...raw, ...o };
    if (o.platform && o.platform !== platform) console.warn(`${p.slug}: platform override ${o.platform} needs a re-scrape to regroup`);
    if (!o.nameAr) delete p.nameAr;
    p.delivered = o.delivered ?? defaultDelivered(p);
    const dir = `/projects/${p.slug}`;
    p.thumbs = await thumbsFor(dir, p.images);
    p.ogImage = `${dir}/og.jpg`;
    await og(p.images.desktop, p.ogImage);
    out.push(p);
  }
  data.platforms[platform as Project["platform"]] = out.sort((a, b) => a.name.localeCompare(b.name));
}
await writeFile("data/projects.json", JSON.stringify(data, null, 2) + "\n");

const showcase: ShowcaseItem[] = JSON.parse(await readFile("data/showcase.json", "utf8"));
for (const s of showcase) s.thumbs = await thumbsFor(`/showcase/${s.slug}`, s.images);
await writeFile("data/showcase.json", JSON.stringify(showcase, null, 2) + "\n");

console.log(`Finalised ${data.count} projects and ${showcase.length} showcase items.`);
