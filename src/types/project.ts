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

export interface Project {
  slug: string;
  name: string;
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
}

export interface ServiceEntry {
  id: string;
  title: string;
  summary: string;
  offerings: string[];
}
