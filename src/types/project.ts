/** Platforms the Work page groups projects by, in display order. */
export const PLATFORMS = [
  "salla",
  "zid",
  "shopify",
  "wordpress",
  "easyorder",
  "rekaz",
  "custom",
  "vibe-coding",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export type Confidence = "high" | "medium" | "low";

export interface ProjectImages {
  /** 1440x900 above the fold, WebP. Paths are relative to /public. */
  desktop: string;
  /** 1440 wide full page (capped height), WebP. */
  desktopFull: string;
  /** 390x844 above the fold (iPhone UA, 2x), WebP. */
  mobile: string;
  /** 390 wide full page (capped height, 2x), WebP. */
  mobileFull: string;
}

/** 800px-wide (desktop) / 400px-wide (mobile) versions for listings. */
export interface ProjectThumbs {
  desktop: string;
  /** Full page at 800px wide, height capped for the hover scroll. */
  desktopFull: string;
  mobile: string;
}

export interface Project {
  slug: string;
  /** Display name in English (transliteration when the brand is Arabic). */
  name: string;
  /** The brand's own Arabic name, when it has one. */
  nameAr?: string;
  /** What was delivered on this project, short phrases. */
  delivered: string[];
  /** Year delivered. Set by hand in data/project-overrides.json; unknown years stay empty. */
  year?: number;
  thumbs: ProjectThumbs;
  /** 1200x630 JPEG for Open Graph, cut from the desktop screenshot. */
  ogImage: string;
  url: string;
  platform: Platform;
  platformConfidence: Confidence;
  /** Raw signals the platform was detected from. */
  platformSignals: string[];
  /** e.g. "WooCommerce" on WordPress, "Next.js" on custom code. */
  platformDetail?: string;
  description: string;
  industry: string;
  country: string;
  language: string;
  categories: string[];
  meta: {
    title: string;
    description: string;
    ogImage: string | null;
    logo: string | null;
    favicon: string | null;
  };
  brand: {
    /** 3-4 dominant brand colours, most important first. */
    colors: string[];
    fonts: string[];
  };
  images: ProjectImages;
  capturedAt: string;
}

export type ProjectsByPlatform = Record<Platform, Project[]>;

export interface ProjectsFile {
  generatedAt: string;
  count: number;
  platforms: ProjectsByPlatform;
}

export interface ExcludedProject {
  url: string;
  reason:
    | "dns"
    | "timeout"
    | "http-error"
    | "ssl"
    | "parked"
    | "closed"
    | "maintenance"
    | "login-wall"
    | "empty"
    | "network";
  detail: string;
}

export interface ShowcaseItem {
  slug: string;
  name: string;
  profession: string;
  url: string | null;
  description: string;
  brand: { colors: string[]; fonts: string[] };
  images: ProjectImages;
  thumbs: ProjectThumbs;
}

export interface ServiceEntry {
  id: string;
  title: string;
  summary: string;
  offerings: { title: string; body: string }[];
}
