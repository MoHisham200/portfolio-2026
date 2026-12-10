import type { Metadata } from "next";
import { site } from "./site";

const ogImage = {
  url: site.ogImage,
  width: 1200,
  height: 630,
  alt: `${site.name}, ${site.role}`,
};

/**
 * Per-page metadata. Child openGraph objects replace the parent's entirely,
 * so every page re-declares the image here instead of relying on the layout.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = ogImage,
}: {
  title?: string;
  description: string;
  path: string;
  /** Page-specific share image (default: the site OG image). */
  image?: { url: string; width: number; height: number; alt: string };
}): Metadata {
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.role}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}
