/**
 * Shared Playwright helpers for the project and showcase capture scripts.
 * Run the scripts with plain Node 24 (type stripping): `node scripts/<name>.mts`.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { devices, type Browser, type BrowserContext, type Page } from "playwright";
import type { ProjectImages } from "../../src/types/project.ts";

export const DESKTOP = { width: 1440, height: 900 };
export const MOBILE = { width: 390, height: 844 };
/** WebP is limited to 16383px per side; keep full pages well under it. */
const MAX_FULL_DESKTOP = 9000;
const MAX_FULL_MOBILE = 7000;

export const DESKTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export async function desktopContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({
    viewport: DESKTOP,
    deviceScaleFactor: 1,
    userAgent: DESKTOP_UA,
    ignoreHTTPSErrors: false,
    locale: "ar-SA",
  });
}

export async function mobileContext(browser: Browser): Promise<BrowserContext> {
  const iphone = devices["iPhone 13"];
  return browser.newContext({
    ...iphone,
    viewport: MOBILE,
    screen: MOBILE,
    deviceScaleFactor: 2,
    locale: "ar-SA",
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Wait for network quiet, fonts and visible images, each with a cap. */
export async function settle(page: Page, ms = 12000): Promise<void> {
  await page.waitForLoadState("networkidle", { timeout: ms }).catch(() => {});
  await page
    .evaluate(async () => {
      const fonts = document.fonts?.ready;
      const imgs = Array.from(document.images)
        .filter((i) => !i.complete && i.getBoundingClientRect().top < innerHeight * 1.5)
        .map((i) => new Promise((r) => { i.onload = i.onerror = r; }));
      await Promise.race([
        Promise.all([fonts, ...imgs]),
        new Promise((r) => setTimeout(r, 6000)),
      ]);
    })
    .catch(() => {});
}

const DISMISS_TEXT = [
  "accept", "accept all", "agree", "i agree", "got it", "ok", "okay", "allow", "allow all",
  "close", "no thanks", "dismiss", "continue", "×", "✕", "x",
  "موافق", "قبول", "أوافق", "اوافق", "قبول الكل", "حسناً", "حسنا", "إغلاق", "اغلاق", "لا شكراً", "لا شكرا", "متابعة",
];

/**
 * Dismiss cookie banners, newsletter pop-ups and similar overlays: click obvious
 * close/accept controls, press Escape, then hide any remaining fixed layer that
 * still covers a large part of the viewport (headers and small widgets stay).
 */
export async function dismissOverlays(page: Page): Promise<void> {
  for (let pass = 0; pass < 2; pass++) {
    await page
      .evaluate((texts) => {
        const visible = (el: Element) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
        };
        const inOverlay = (el: Element) => {
          for (let n: Element | null = el; n; n = n.parentElement) {
            const s = getComputedStyle(n);
            if (s.position === "fixed" || n.getAttribute("role") === "dialog" || n.tagName === "DIALOG") return true;
            if (/cookie|consent|popup|modal|newsletter|gdpr/i.test(`${n.id} ${n.className}`)) return true;
          }
          return false;
        };
        const nodes = document.querySelectorAll(
          'button, [role="button"], a, [aria-label*="close" i], [aria-label*="إغلاق"], [class*="close" i]',
        );
        for (const el of Array.from(nodes)) {
          if (!visible(el) || !inOverlay(el)) continue;
          const label = (el.textContent || el.getAttribute("aria-label") || "").trim().toLowerCase();
          const isClose = /close|dismiss/i.test(`${el.className} ${el.getAttribute("aria-label") ?? ""}`);
          if (isClose || texts.includes(label)) (el as HTMLElement).click();
        }
      }, DISMISS_TEXT)
      .catch(() => {});
    await page.keyboard.press("Escape").catch(() => {});
    await sleep(500);
  }

  await page
    .evaluate(() => {
      const vw = innerWidth;
      const vh = innerHeight;
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        const s = getComputedStyle(el);
        if (s.position !== "fixed") continue;
        const r = el.getBoundingClientRect();
        const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
        const h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
        if ((w * h) / (vw * vh) > 0.3) (el as HTMLElement).style.setProperty("display", "none", "important");
      }
      // Pop-ups often lock scroll on <html>/<body>.
      for (const el of [document.documentElement, document.body]) {
        el.style.setProperty("overflow", "auto", "important");
        el.classList.remove("modal-open", "overflow-hidden", "no-scroll");
      }
    })
    .catch(() => {});
}

/** Scroll the page in steps so lazy images load, then return to the top. */
export async function primeLazy(page: Page, maxPx: number): Promise<void> {
  await page
    .evaluate(async (max) => {
      const step = Math.round(innerHeight * 0.8);
      const end = Math.min(document.documentElement.scrollHeight, max);
      for (let y = 0; y < end; y += step) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 180));
      }
      scrollTo(0, 0);
    }, maxPx)
    .catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  await sleep(600);
}

async function toWebp(png: Buffer, file: string, width: number, quality: number) {
  await mkdir(path.dirname(file), { recursive: true });
  const out = await sharp(png)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 5, smartSubsample: true })
    .toBuffer();
  await writeFile(file, out);
}

async function fullShot(page: Page, maxH: number): Promise<Buffer> {
  const height = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
  const vp = page.viewportSize()!;
  if (!height || height <= maxH) return page.screenshot({ fullPage: true, animations: "disabled" });
  return page.screenshot({
    fullPage: true,
    animations: "disabled",
    clip: { x: 0, y: 0, width: vp.width, height: maxH },
  });
}

/**
 * Capture the four images for one site into public/<dir>/<slug>/ and return
 * their public paths. `desktop` and `mobile` must already be on the page.
 */
export async function captureImages(
  desktop: Page,
  mobile: Page,
  publicDir: string,
  baseDir: string,
  slug: string,
): Promise<ProjectImages> {
  const dir = path.join(publicDir, baseDir, slug);
  const rel = (f: string) => `/${baseDir}/${slug}/${f}`;

  await toWebp(await desktop.screenshot({ animations: "disabled" }), path.join(dir, "desktop.webp"), 1440, 82);
  await primeLazy(desktop, MAX_FULL_DESKTOP);
  await dismissOverlays(desktop);
  await toWebp(await fullShot(desktop, MAX_FULL_DESKTOP), path.join(dir, "desktop-full.webp"), 1440, 70);

  await toWebp(await mobile.screenshot({ animations: "disabled" }), path.join(dir, "mobile.webp"), 780, 82);
  await primeLazy(mobile, MAX_FULL_MOBILE);
  await dismissOverlays(mobile);
  await toWebp(await fullShot(mobile, MAX_FULL_MOBILE), path.join(dir, "mobile-full.webp"), 780, 70);

  return {
    desktop: rel("desktop.webp"),
    desktopFull: rel("desktop-full.webp"),
    mobile: rel("mobile.webp"),
    mobileFull: rel("mobile-full.webp"),
  };
}

/* ---------------------------------------------------------------- colours */

type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
}

export function rgbToHex([r, g, b]: RGB): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

/** Parse rgb()/rgba()/#hex into a hex string; transparent or invalid gives null. */
export function normalizeColor(value: string): string | null {
  const v = value.trim().toLowerCase();
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})([0-9a-f]{2})?$/);
  if (hex) {
    if (hex[2] && parseInt(hex[2], 16) < 128) return null;
    const h = hex[1].length === 3 ? hex[1].split("").map((c) => c + c).join("") : hex[1];
    return `#${h}`;
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const a = rgb[4] === undefined ? 1 : rgb[4].endsWith("%") ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    if (a < 0.5) return null;
    return rgbToHex([+rgb[1], +rgb[2], +rgb[3]]);
  }
  return null;
}

function saturation([r, g, b]: RGB): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

function lightness([r, g, b]: RGB): number {
  return (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
}

function distance(a: RGB, b: RGB): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Near-white, near-black and flat greys are layout colours, not brand colours. */
export function isNeutral(hex: string): boolean {
  const c = hexToRgb(hex);
  const l = lightness(c);
  return l > 0.94 || l < 0.08 || saturation(c) < 0.12;
}

/** Dominant colours of an image buffer (logo or screenshot), most common first. */
export async function imagePalette(input: Buffer, max = 6): Promise<{ hex: string; share: number }[]> {
  const { data, info } = await sharp(input)
    .flatten({ background: "#ffffff" })
    .resize(64, 64, { fit: "inside" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const buckets = new Map<string, { sum: RGB; n: number }>();
  let total = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const c: RGB = [data[i], data[i + 1], data[i + 2]];
    const key = c.map((v) => v >> 4).join(",");
    const b = buckets.get(key) ?? { sum: [0, 0, 0], n: 0 };
    b.sum = [b.sum[0] + c[0], b.sum[1] + c[1], b.sum[2] + c[2]];
    b.n++;
    total++;
    buckets.set(key, b);
  }
  return [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, max * 3)
    .map((b) => ({ hex: rgbToHex(b.sum.map((v) => v / b.n) as RGB), share: b.n / total }))
    .slice(0, max);
}

/**
 * Merge weighted colour candidates: similar colours collapse into the heaviest,
 * neutrals are only kept when they dominate (a black-and-white brand), result
 * is the top `count`.
 */
export function rankColors(candidates: { hex: string; weight: number }[], count = 4): string[] {
  const merged: { rgb: RGB; hex: string; weight: number }[] = [];
  for (const c of candidates) {
    const rgb = hexToRgb(c.hex);
    const hit = merged.find((m) => distance(m.rgb, rgb) < 38);
    if (hit) hit.weight += c.weight;
    else merged.push({ rgb, hex: c.hex, weight: c.weight });
  }
  merged.sort((a, b) => b.weight - a.weight);
  const brand = merged.filter((m) => !isNeutral(m.hex));
  const neutral = merged.filter((m) => isNeutral(m.hex));
  const picked = brand.slice(0, count);
  // A dark or light base the site is built on still belongs in the identity.
  for (const n of neutral) {
    if (picked.length >= count) break;
    if (n.weight >= (picked[0]?.weight ?? 0) * 0.5 || picked.length < 2) picked.push(n);
  }
  return picked.slice(0, count).map((m) => m.hex);
}

/**
 * In-page extraction of brand colour and font candidates: brand-named CSS
 * custom properties, button/link/header colours, and the families in use.
 */
export async function pageBrand(page: Page): Promise<{
  colors: { hex: string; weight: number }[];
  fonts: string[];
}> {
  const raw = await page.evaluate(() => {
    const out: { value: string; weight: number }[] = [];
    const brandVar = /(primary|brand|main|accent|theme|secondary|base-color|store-color|color-1)/i;
    const root = getComputedStyle(document.documentElement);
    const seen = new Set<string>();
    const scan = (rules: CSSRuleList) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSStyleRule && /(:root|html|body)/.test(rule.selectorText)) {
          for (const prop of Array.from(rule.style)) {
            if (!prop.startsWith("--") || seen.has(prop) || !brandVar.test(prop)) continue;
            seen.add(prop);
            const v = root.getPropertyValue(prop).trim() || rule.style.getPropertyValue(prop).trim();
            // Salla/Zid themes store channels: "12, 34, 56" or "12 34 56".
            const ch = v.match(/^(\d{1,3})[,\s]+(\d{1,3})[,\s]+(\d{1,3})$/);
            out.push({ value: ch ? `rgb(${ch[1]}, ${ch[2]}, ${ch[3]})` : v, weight: 2.5 });
          }
        } else if ("cssRules" in rule) {
          try { scan((rule as CSSGroupingRule).cssRules); } catch { /* ignore */ }
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try { scan(sheet.cssRules); } catch { /* cross-origin */ }
    }

    const pick = (sel: string, props: string[], weight: number, limit = 6) => {
      for (const el of Array.from(document.querySelectorAll(sel)).slice(0, limit)) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const s = getComputedStyle(el);
        for (const p of props) out.push({ value: s.getPropertyValue(p), weight });
      }
    };
    pick('button, .btn, [class*="btn-primary"], [class*="button" i], salla-button, a[class*="btn"]', ["background-color"], 3, 12);
    pick("header, .header, [class*='navbar']", ["background-color"], 2, 3);
    pick("footer", ["background-color"], 1.5, 1);
    pick("h1, h2", ["color"], 1, 6);
    pick("main a, nav a", ["color"], 0.5, 12);
    pick("body", ["background-color"], 2, 1);

    const fam = (sel: string) => {
      const el = document.querySelector(sel);
      return el ? getComputedStyle(el).fontFamily : "";
    };
    const families = [fam("h1") || fam("h2"), fam("body"), fam("button"), fam("nav a")]
      .flatMap((f) => f.split(","))
      .map((f) => f.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
    const loaded = new Set<string>();
    document.fonts?.forEach((f) => { if (f.status === "loaded") loaded.add(f.family.replace(/^["']|["']$/g, "")); });
    return { out, families, loaded: [...loaded] };
  });

  // Framework and widget defaults that are not the brand: Bootstrap, iOS and
  // Tailwind blues, Tailwind v1/v3 greys and red (Salla sale badges), the
  // WordPress block/admin palette, WhatsApp green.
  const defaults = new Set([
    "#007aff", "#007bff", "#0d6efd", "#3b82f6", "#2563eb", "#0000ff", "#0000ee", "#551a8b",
    "#1a202c", "#2d3748", "#4a5568", "#718096", "#a0aec0", "#2b6cb0", "#215387", "#3182ce",
    "#111827", "#1f2937", "#374151", "#4b5563", "#6b7280", "#9ca3af", "#d1d5db", "#e5e7eb", "#f3f4f6",
    "#ef4444", "#dc2626", "#25d366", "#128c7e", "#0693e3", "#32373c", "#cf2e2e",
    // A status palette injected by a plugin shared across several WordPress sites.
    "#13612e", "#1159af", "#b82105", "#f7630c", "#f5a524", "#edf2f7",
  ]);
  const colors = raw.out
    .map((c) => ({ hex: normalizeColor(c.value), weight: c.weight }))
    .filter((c): c is { hex: string; weight: number } => !!c.hex && !defaults.has(c.hex));

  const generic = /^(sans-serif|serif|monospace|system-ui|-apple-system|blinkmacsystemfont|segoe ui|roboto|helvetica|helvetica neue|arial|apple color emoji|segoe ui emoji|segoe ui symbol|noto color emoji|oxygen-sans|oxygen|ubuntu|cantarell|tahoma|woodmart-font|inherit|initial|ui-sans-serif|fontawesome|font awesome.*|sallaicons|icomoon|.*icons?)$/i;
  const fonts: string[] = [];
  for (const f of [...raw.families, ...raw.loaded]) {
    if (generic.test(f) || fonts.some((x) => x.toLowerCase() === f.toLowerCase())) continue;
    fonts.push(f);
  }
  return { colors, fonts: fonts.slice(0, 3) };
}

export async function fetchBuffer(url: string, timeoutMs = 15000): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), headers: { "user-agent": DESKTOP_UA } });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}
