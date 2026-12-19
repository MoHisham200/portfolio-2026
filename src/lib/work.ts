import projectsFile from "../../data/projects.json";
import showcaseFile from "../../data/showcase.json";
import servicesFile from "../../data/services.json";
import overridesFile from "../../data/project-overrides.json";
import { deliveryPlatforms, type DeliveryId } from "@/lib/platforms";
import type { Platform, Project, ProjectsFile, ServiceEntry, ShowcaseItem } from "@/types/project";

const data = projectsFile as unknown as ProjectsFile;
export const showcase = showcaseFile as unknown as ShowcaseItem[];
export const services = servicesFile as unknown as ServiceEntry[];

/**
 * Display order for "All": strongest visuals first, platforms interleaved so the
 * first screens show the range. Anything not listed follows, by platform. The
 * Shemagh Al Mujaddid store is last: its screenshots show a shemagh, so it is never
 * a first or example spot.
 */
const ORDER = [
  "elovyn", "lamabed", "ladhaa", "alansaf", "taaboodk-sa", "noviq-sa", "rainbowtoy-store", "smoucars",
  "missgranola", "closets-sa", "vida-football", "dbdrih", "romancflower",
  "velinaboutiquesa", "waqf-eco", "coffeeoriginsa", "aqua-leaf", "mam-taqeem", "de-online",
  "talapearll", "diaf-ksa", "rahiqomnyat", "ares-comfort", "joud-sa", "fanualrufuf",
  "leverage-stores", "if-office-consult", "raneemboutique", "kidsland-school", "rayonboutique",
  "tajhizat-souq", "ramonena-shop", "devarcha-sa", "dar-view", "jandulboutique", "tasaruealafiq", "mujaddid",
];

const rank = (slug: string) => {
  const i = ORDER.indexOf(slug);
  return i === -1 ? ORDER.length : i;
};

const overrides = overridesFile as unknown as Record<string, { year?: number }>;

export const projects: Project[] = Object.values(data.platforms)
  .flat()
  .map((p) => (overrides[p.slug]?.year ? { ...p, year: overrides[p.slug].year } : p))
  .sort((a, b) => rank(a.slug) - rank(b.slug));

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function neighbours(slug: string): { prev: Project; next: Project } {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] };
}

/* --------------------------------------------------------------- platforms */

export const isWoo = (p: Project) => p.platform === "wordpress" && p.platformDetail === "WooCommerce";

/** The delivery row a project belongs to (custom code and vibe coding share one). */
export const platformId = (p: Project): DeliveryId => (p.platform === "vibe-coding" ? "custom" : p.platform);

/** What I do on each platform: the line at the head of its section on Work. */
const INTRO: Record<DeliveryId, string> = {
  wordpress:
    "Company sites and WooCommerce stores: custom page design, a structure the team can edit, and right-to-left Arabic.",
  salla: "Store setup, theme customisation and a storefront built for the phone first, with right-to-left Arabic.",
  zid: "Store setup and theme customisation, with a mobile-first storefront.",
  shopify: "Store setup and theme customisation, including Arabic RTL storefronts.",
  easyorder: "Stores on EasyOrder, set up and styled to the brand.",
  rekaz: "Sites on Rekaz, set up and styled to the brand.",
  custom: "Sites and web apps built from scratch when a store platform is not the right fit.",
};

/** Every delivery platform in site order; `shown` says whether it has projects here. */
export const platformGroups = deliveryPlatforms.map((d) => ({
  id: d.id,
  label: d.short,
  intro: INTRO[d.id],
  shown: projects.filter((p) => platformId(p) === d.id).length,
}));

export type PlatformGroup = (typeof platformGroups)[number];

/** Work's chapters in page order: a platform has one as soon as it has a project here. */
export const CHAPTER_ORDER: readonly DeliveryId[] = ["salla", "zid", "shopify", "wordpress", "easyorder", "rekaz"];
export const chapterGroups = CHAPTER_ORDER.map((id) => platformGroups.find((g) => g.id === id)!).filter((g) => g.shown > 0);

/**
 * Where a platform lives on Work: its own chapter, the custom code chapter, or the
 * "on request" note for platforms with no public examples (EasyOrder, Rekaz).
 */
export function workHref(id: DeliveryId): string {
  if (id === "custom") return "/work#custom-code";
  return chapterGroups.some((g) => g.id === id) ? `/work#${id}` : "/work#on-request";
}

/* ------------------------------------------------------------ what I built */

/*
 * One sentence per delivery item in the data. Generic on purpose: it says what the
 * work on that platform is, with no results or numbers.
 * TODO(Mohamed): review these sentences; they appear on every project page.
 */
const BUILT: Record<string, string> = {
  "Salla store setup": "Salla store set up, from the theme to a storefront ready to take orders",
  "Zid store setup": "Zid store set up, from the theme to a storefront ready to take orders",
  "Shopify store setup": "Shopify store set up, from the theme to a storefront ready to take orders",
  "EasyOrder store setup": "EasyOrder store set up, from the pages to a storefront ready to take orders",
  "Rekaz site setup": "Rekaz site set up, from the pages to a storefront ready for bookings and orders",
  "Theme customisation": "Theme customised to the brand: colours, home page sections and product pages",
  "Mobile-first storefront": "Storefront laid out for the phone first, then widened for desktop",
  "Responsive storefront": "Storefront that adapts from phone to desktop",
  "WordPress site build": "Site built on WordPress, with pages the team can edit",
  "WordPress & WooCommerce build": "WooCommerce store on WordPress: catalogue, product pages and checkout",
  "Custom page design": "Page layouts designed around this business",
  "Responsive layout": "Layout that adapts from phone to desktop",
  "Arabic RTL layout": "Right-to-left Arabic layout",
  "English storefront": "Left-to-right English storefront",
};

export const builtOn = (p: Project): string[] => p.delivered.map((d) => BUILT[d] ?? d);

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
  const colors = p.brand.colors.length ? p.brand.colors : ["#8fc35e"];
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
export function heroTheme(p: Pick<Project, "brand">) {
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
