import type { MetadataRoute } from "next";
import { nav, site } from "@/lib/site";

// No lastModified: with Cache Components a per-request date would stop this from
// being prerendered, and the pages change rarely.
export default function sitemap(): MetadataRoute.Sitemap {
  return nav.map((item) => ({
    url: new URL(item.href, site.url).toString(),
    changeFrequency: "monthly",
    priority: item.href === "/" ? 1 : item.href === "/work" ? 0.9 : 0.7,
  }));
}
