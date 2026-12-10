import projectsFile from "../../data/projects.json";
import showcaseFile from "../../data/showcase.json";
import servicesFile from "../../data/services.json";
import type { Platform, Project, ProjectsFile, ServiceEntry, ShowcaseItem } from "@/types/project";

const data = projectsFile as unknown as ProjectsFile;
export const showcase = showcaseFile as unknown as ShowcaseItem[];
export const services = servicesFile as unknown as ServiceEntry[];

/**
 * Display order for "All": strongest visuals first, platforms interleaved so the
 * first screens show the range. Anything not listed follows, by platform.
 */
const ORDER = [
  "mujaddid", "elovyn", "ladhaa", "lamabed", "alansaf", "taaboodk-sa", "noviq-sa", "smoucars",
  "missgranola", "closets-sa", "vida-football", "dbdrih", "romancflower", "rainbowtoy-store",
  "velinaboutiquesa", "waqf-eco", "coffeeoriginsa", "aqua-leaf", "mam-taqeem", "de-online",
  "talapearll", "diaf-ksa", "rahiqomnyat", "ares-comfort", "joud-sa", "fanualrufuf",
  "leverage-stores", "if-office-consult", "raneemboutique", "kidsland-school", "rayonboutique",
  "tajhizat-souq", "ramonena-shop", "devarcha-sa", "dar-view", "jandulboutique", "tasaruealafiq",
];

/** Home: six of the strongest, mixed platforms. */
export const FEATURED = ["mujaddid", "elovyn", "lamabed", "taaboodk-sa", "alansaf", "noviq-sa"];

const rank = (slug: string) => {
  const i = ORDER.indexOf(slug);
  return i === -1 ? ORDER.length : i;
};

export const projects: Project[] = Object.values(data.platforms)
  .flat()
  .sort((a, b) => rank(a.slug) - rank(b.slug));

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function neighbours(slug: string): { prev: Project; next: Project } {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] };
}

export const featuredProjects = FEATURED.map((s) => getProject(s)).filter((p): p is Project => !!p);

/* ----------------------------------------------------------------- filters */

export type FilterId = "all" | "salla" | "wordpress" | "woocommerce" | "zid" | "shopify";

export const isWoo = (p: Project) => p.platform === "wordpress" && p.platformDetail === "WooCommerce";

export function matches(p: Project, f: FilterId): boolean {
  if (f === "all") return true;
  if (f === "woocommerce") return isWoo(p);
  return p.platform === f;
}

type FilterMeta = {
  id: FilterId;
  label: string;
  /** Short mono mark, used in the platform intro block. */
  mark: string;
  intro: string;
};

const FILTER_META: FilterMeta[] = [
  { id: "all", label: "All", mark: "*", intro: "" },
  {
    id: "salla",
    label: "Salla",
    mark: "salla",
    intro:
      "Store setup on Salla, theme customisation, catalogue structure and a storefront that works on the phone first, in Arabic and English.",
  },
  {
    id: "wordpress",
    label: "WordPress",
    mark: "wp",
    intro:
      "Company sites and stores on WordPress: custom page design, a structure the team can edit themselves, and Arabic RTL done properly.",
  },
  {
    id: "woocommerce",
    label: "WooCommerce",
    mark: "woo",
    intro: "Stores on WordPress with WooCommerce: product catalogues, checkout and pages styled to the brand.",
  },
  {
    id: "zid",
    label: "Zid",
    mark: "zid",
    intro: "Store setup on Zid and theme customisation, with a mobile-first storefront.",
  },
  {
    id: "shopify",
    label: "Shopify",
    mark: "shopify",
    intro: "Shopify stores with theme customisation, including Arabic RTL storefronts.",
  },
];

/** Filters with at least one project (platforms with none stay in services only). */
export const filters = FILTER_META.map((f) => ({
  ...f,
  count: projects.filter((p) => matches(p, f.id)).length,
})).filter((f) => f.count > 0);

export const PLATFORM_LABEL: Record<Platform, string> = {
  salla: "Salla",
  zid: "Zid",
  shopify: "Shopify",
  wordpress: "WordPress",
  easyorder: "EasyOrder",
  rekaz: "Rekaz",
  custom: "Custom code",
  "vibe-coding": "Vibe coding",
};

export function platformLabel(p: Project): string {
  return isWoo(p) ? "WooCommerce" : PLATFORM_LABEL[p.platform];
}

export const COUNTRY_CODE: Record<string, string> = {
  "Saudi Arabia": "KSA",
  "United Kingdom": "UK",
  Egypt: "EG",
  "United Arab Emirates": "UAE",
  Kuwait: "KW",
};

export const stats = {
  projects: projects.length,
  platforms: new Set(projects.map((p) => p.platform)).size,
  countries: [...new Set(projects.map((p) => p.country))],
};

/* ----------------------------------------------------------------- colour */

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** WCAG relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function saturation(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const l = (max + min) / 2;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/**
 * A project's tint for our dark system: `accent` is its most saturated colour
 * (the one that reads as "the brand"), `deep` its darkest, `ink` the text colour
 * that passes on the accent.
 */
export function brandTint(p: Pick<Project, "brand">): { accent: string; second: string; deep: string; ink: string } {
  const colors = p.brand.colors.length ? p.brand.colors : ["#b9f26b"];
  // Colours are ranked by importance; take the first that reads as a colour
  // (not a grey, not near-white) rather than the most saturated, which is often
  // a stray widget colour.
  const chromatic = colors.filter((c) => saturation(c) > 0.18 && luminance(c) < 0.85);
  const accent = chromatic[0] ?? colors[0];
  const second = chromatic[1] ?? colors.find((c) => c !== accent) ?? accent;
  const deep = [...colors].sort((a, b) => luminance(a) - luminance(b))[0];
  const ink = contrast(accent, "#0b0c0b") >= contrast(accent, "#f2f4f0") ? "#0b0c0b" : "#f2f4f0";
  return { accent, second, deep, ink };
}

/** Mix two hex colours in sRGB (t = share of `b`). */
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Colours for a project's own hero: a dark ground made from its darkest colour,
 * a glow and a button in its accent (lifted until it reads on the ground), and
 * the ink that passes on that button.
 */
export function heroTheme(p: Project) {
  const t = brandTint(p);
  const ground = mix(t.deep, "#0b0c0b", luminance(t.deep) > 0.04 ? 0.62 : 0.25);
  // The button takes a brand colour only when one stands out on the ground by
  // itself; lifting a dark brand colour toward white just makes it grey.
  const button =
    p.brand.colors.find((c) => saturation(c) > 0.3 && contrast(c, ground) >= 3.5) ?? "#f2f4f0";
  const ink = contrast(button, "#0b0c0b") >= contrast(button, "#f2f4f0") ? "#0b0c0b" : "#f2f4f0";
  return { ground, glow: t.accent, glow2: t.second, button, ink };
}

export function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}
