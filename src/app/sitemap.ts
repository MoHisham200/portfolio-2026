import type { MetadataRoute } from "next";
import { nav, site } from "@/lib/site";
import { projects } from "@/lib/work";

// No lastModified: with Cache Components a per-request date would stop this from
// being prerendered, and the pages change rarely.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = nav.map((item) => ({
    url: new URL(item.href, site.url).toString(),
    changeFrequency: "monthly",
    priority: item.href === "/" ? 1 : item.href === "/work" ? 0.9 : 0.7,
  }));
  const work: MetadataRoute.Sitemap = projects.map((p) => ({
    url: new URL(`/work/${p.slug}`, site.url).toString(),
    changeFrequency: "yearly",
    priority: 0.6,
  }));
  return [...pages, ...work];
}
