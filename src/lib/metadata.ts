import type { MetaDescriptor } from "react-router";
import { site } from "./site";

type ShareImage = { url: string; width: number; height: number; alt: string };

const ogImage: ShareImage = {
  url: site.ogImage,
  width: 1200,
  height: 630,
  alt: `${site.name}, ${site.role}`,
};

/** Absolute URL on the site; the home page has no trailing slash (as before). */
export const absolute = (path: string) => (path === "/" ? site.url : new URL(path, site.url).toString());

/**
 * A route's full <head> metadata, for its `meta` export. React Router does not merge
 * parent and child meta (the deepest route wins), so every route returns the whole
 * set: title, description, canonical, Open Graph and Twitter, with absolute URLs.
 */
export function pageMeta({
  title,
  description = site.description,
  path,
  image = ogImage,
  noindex = false,
}: {
  /** Page title; " — Mohamed Hisham" is appended. Omit for the home page. */
  title?: string;
  description?: string;
  /** Canonical path. Omit for pages that should not have one (404). */
  path?: string;
  /** Page-specific share image (default: the site OG image). */
  image?: ShareImage;
  noindex?: boolean;
}): MetaDescriptor[] {
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.role}`;
  const imageUrl = absolute(image.url);
  return [
    { title: fullTitle },
    { name: "description", content: description },
    ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
    { name: "application-name", content: site.name },
    { name: "author", content: site.name },
    { name: "creator", content: site.name },
    ...(path ? [{ tagName: "link", rel: "canonical", href: absolute(path) }] : []),
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:url", content: absolute(path ?? "/") },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: "en_US" },
    { property: "og:image", content: imageUrl },
    { property: "og:image:width", content: String(image.width) },
    { property: "og:image:height", content: String(image.height) },
    { property: "og:image:alt", content: image.alt },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
  ];
}
