/**
 * Projects pipeline: reads data/project-links.txt, checks each site is alive,
 * detects its platform, extracts identity and content, captures desktop and
 * mobile screenshots, and writes data/projects.json + data/excluded.json.
 *
 *   node scripts/scrape-projects.mts            all links
 *   node scripts/scrape-projects.mts mujaddid   only links containing "mujaddid"
 *
 * Hand-written copy lives in data/project-overrides.json and wins over the
 * generated fields (description, name, industry, platform after confirmation).
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, type Browser, type Page, type Response } from "playwright";
import {
  PLATFORMS,
  type Confidence,
  type ExcludedProject,
  type Platform,
  type Project,
  type ProjectsFile,
} from "../src/types/project.ts";
import {
  captureImages,
  desktopContext,
  dismissOverlays,
  fetchBuffer,
  imagePalette,
  mobileContext,
  pageBrand,
  rankColors,
  settle,
} from "./lib/capture.mts";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "data");
const PUBLIC = path.join(ROOT, "public");
const CONCURRENCY = 3;
/** Slow hosts: NAV_TIMEOUT=120000 npm run scrape:projects -- <slug> */
const NAV_TIMEOUT = Number(process.env.NAV_TIMEOUT ?? 45000);

type Fail = { kind: "excluded"; item: ExcludedProject; retry: boolean };
type Ok = { kind: "ok"; project: Project };

const log = (slug: string, msg: string) => console.log(`[${slug}] ${msg}`);

function slugFor(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, "");
  return host.replace(/\.(com|sa|store|online|org|net|co\.uk|co|shop)$/i, "").replace(/\./g, "-");
}

/* ------------------------------------------------------------- liveness */

const PARKED = [
  /domain (name )?(is |may be )?for sale/i, /buy this domain/i, /this domain (has )?expired/i,
  /domain has expired/i, /parked (free|domain)/i, /hugedomains/i, /sedoparking|sedo\.com/i,
  /dan\.com/i, /afternic/i, /namecheap parking/i, /this domain is parked/i,
  /انتهت صلاحية (هذا )?النطاق/, /النطاق (معروض )?للبيع/,
];
const CLOSED = [
  /المتجر مغلق/, /المتجر (غير متاح|متوقف)/, /store (is )?(temporarily )?closed/i,
  /this store is unavailable/i, /store (is )?not available/i, /المتجر غير متوفر/, /تم إيقاف المتجر/,
  /account (has been )?suspended/i, /website is (currently )?(suspended|unavailable)/i,
];
const MAINTENANCE = [
  /under maintenance/i, /maintenance mode/i, /briefly unavailable for scheduled maintenance/i,
  /تحت الصيانة/, /وضع الصيانة/, /(نعمل|جاري العمل) على (تطوير|تحديث) المتجر/, /coming soon/i, /قريبا(ً)? *$/m,
];
const LOGIN = [/enter (store|using) password/i, /password protected/i, /opening soon/i];

function classifyNavError(err: unknown): { reason: ExcludedProject["reason"]; retry: boolean } {
  const m = String((err as Error)?.message ?? err);
  if (/ERR_NAME_NOT_RESOLVED|ENOTFOUND/.test(m)) return { reason: "dns", retry: false };
  if (/Timeout|ERR_TIMED_OUT/i.test(m)) return { reason: "timeout", retry: true };
  if (/ERR_CERT|SSL|ERR_SSL/i.test(m)) return { reason: "ssl", retry: false };
  return { reason: "network", retry: true };
}

async function checkPage(page: Page, res: Response | null): Promise<ExcludedProject["reason"] | null> {
  if (res && res.status() >= 400) return "http-error";
  const finalUrl = page.url();
  if (/\/password(\b|\/|$)|\/login|\/account\/login|wp-login\.php/i.test(new URL(finalUrl).pathname)) return "login-wall";
  const { text, title, html } = await page.evaluate(() => ({
    text: (document.body?.innerText ?? "").slice(0, 6000),
    title: document.title,
    html: document.documentElement.outerHTML.length,
  }));
  const hay = `${title}\n${text}`;
  if (PARKED.some((r) => r.test(hay))) return "parked";
  if (CLOSED.some((r) => r.test(hay))) return "closed";
  if (LOGIN.some((r) => r.test(hay)) && text.length < 1500) return "login-wall";
  if (MAINTENANCE.some((r) => r.test(hay)) && text.length < 1500) return "maintenance";
  if (text.trim().length < 40 && html < 4000) return "empty";
  return null;
}

/* ------------------------------------------------------------- platform */

type Signal = { platform: Platform; label: string; strong: boolean };

function detectPlatform(
  html: string,
  headers: Record<string, string>,
  requests: string[],
  globals: Record<string, boolean>,
): { platform: Platform; confidence: Confidence; signals: string[]; detail?: string } {
  const hits: Signal[] = [];
  const reqs = requests.join("\n");
  const hdr = JSON.stringify(headers).toLowerCase();
  const add = (platform: Platform, label: string, strong: boolean, cond: boolean) => {
    if (cond) hits.push({ platform, label, strong });
  };

  add("salla", "cdn.salla.* assets", true, /cdn\.salla\.(sa|network)|salla\.network/i.test(reqs) || /cdn\.salla\.(sa|network)/i.test(html));
  add("salla", "salla web components", true, /<salla-[a-z-]+/i.test(html));
  add("salla", "window.salla", true, globals.salla);
  add("salla", "salla.sa reference", false, /salla\.sa/i.test(html));

  add("zid", "zidcdn / media.zid.store assets", true, /zidcdn|media\.zid\.store|zid\.store\/(themes|static)/i.test(reqs + html));
  add("zid", "zid headers", true, /x-zid|zid\.store/.test(hdr));
  add("zid", "window.zid", true, globals.zid);
  add("zid", "zid.store reference", false, /zid\.store/i.test(html));

  add("shopify", "cdn.shopify.com assets", true, /cdn\.shopify\.com|\/cdn\/shop\//i.test(reqs + html));
  add("shopify", "Shopify.theme", true, globals.shopify || /Shopify\.theme/.test(html));
  add("shopify", "shopify headers", true, /x-shopid|x-shopify|powered-by":"shopify/.test(hdr));

  add("wordpress", "wp-content assets", true, /\/wp-content\//i.test(reqs + html));
  add("wordpress", "wp-json API", true, /wp-json/i.test(html) || /wp-json/.test(hdr));
  add("wordpress", "generator WordPress", true, /<meta[^>]+generator[^>]+WordPress/i.test(html));

  add("easyorder", "easy-orders assets", true, /easy-?orders?\.(net|com|io)|easyorders/i.test(reqs + html));
  add("easyorder", "EasyOrder reference", false, /easy\s?order/i.test(html));

  add("rekaz", "rekaz assets", true, /rekaz\.(io|sa|com)|rekaz-/i.test(reqs + html));
  add("rekaz", "Rekaz reference", false, /\brekaz\b|ركاز/i.test(html));

  const score = new Map<Platform, { s: number; labels: string[] }>();
  for (const h of hits) {
    const cur = score.get(h.platform) ?? { s: 0, labels: [] };
    cur.s += h.strong ? 2 : 1;
    cur.labels.push(h.label);
    score.set(h.platform, cur);
  }
  const ranked = [...score.entries()].sort((a, b) => b[1].s - a[1].s);

  if (!ranked.length) {
    const tech: string[] = [];
    if (/\/_next\/|__NEXT_DATA__/.test(reqs + html)) tech.push("Next.js");
    if (/\/_nuxt\/|__NUXT__/.test(reqs + html)) tech.push("Nuxt");
    if (/laravel_session|XSRF-TOKEN/i.test(hdr)) tech.push("Laravel");
    if (/x-powered-by":"(php|asp\.net|express)/.test(hdr)) tech.push(hdr.match(/x-powered-by":"([^"]+)/)![1]);
    if (/webflow/i.test(html)) tech.push("Webflow");
    if (/wix\.com|wixstatic/i.test(reqs)) tech.push("Wix");
    return {
      platform: "custom",
      confidence: tech.length ? "medium" : "low",
      signals: tech.length ? tech.map((t) => `stack: ${t}`) : ["no platform fingerprint found"],
      detail: tech.join(", ") || undefined,
    };
  }

  const [top, second] = ranked;
  const conflict = second && second[1].s >= top[1].s - 1;
  const confidence: Confidence = conflict ? "low" : top[1].s >= 4 ? "high" : top[1].s >= 2 ? "medium" : "low";
  let detail: string | undefined;
  if (top[0] === "wordpress" && /woocommerce/i.test(reqs + html)) detail = "WooCommerce";
  return {
    platform: top[0],
    confidence,
    signals: ranked.flatMap(([p, v]) => v.labels.map((l) => `${p}: ${l}`)),
    detail,
  };
}

/* -------------------------------------------------------------- content */

const INDUSTRIES: [string, RegExp][] = [
  ["Shemaghs & menswear", /شماغ|أشمغة|اشمغة|غتر|ثوب|ثياب|thobe|shemagh|menswear|رجالي/i],
  ["Abayas & modest fashion", /عباي|abaya|جلابي|jalabiya|modest/i],
  ["Fashion & boutique", /boutique|بوتيك|fashion|أزياء|ازياء|فساتين|dress|ملابس|clothing|closet/i],
  ["Perfumes & oud", /عطور|عطر|perfume|fragrance|عود|oud|بخور|incense|دهن/i],
  ["Jewellery & accessories", /مجوهرات|jewel|إكسسوار|اكسسوار|accessor|ساعات|pearl|لؤلؤ|ذهب|gold/i],
  ["Beauty & skincare", /تجميل|beauty|skin ?care|بشرة|مكياج|makeup|cosmetic|عناية/i],
  ["Coffee", /قهوة|coffee|بن |espresso|محمصة|roast/i],
  ["Food & sweets", /حلويات|sweets|granola|جرانولا|تمور|dates|عسل|honey|food|طعام|شوكولا|chocolate|مكسرات|nuts/i],
  ["Flowers & gifts", /ورد|زهور|flower|gift|هدايا|هدية|bouquet/i],
  ["Toys & kids", /ألعاب|العاب|toy|أطفال|kids|baby/i],
  ["Furniture & home", /أثاث|اثاث|furniture|مفروشات|سرير|bed|مراتب|mattress|home decor|ديكور|comfort|كنب|sofa|closet|دولاب|مطابخ|kitchen/i],
  ["Sports & football", /football|كرة|رياض|sport|fitness/i],
  ["Equipment & supplies", /تجهيزات|معدات|equipment|supplies|مستلزمات/i],
  ["Cars & automotive", /سيارات|سيارة|cars?\b|auto/i],
  ["Education", /school|مدرسة|روضة|تعليم|education|academy|أكاديمية/i],
  ["Consulting & services", /استشار|consult|مكتب|office|خدمات|services/i],
  ["Non-profit", /وقف|waqf|جمعية|خيري|charity|non-?profit|\.org\b/i],
  ["Real estate & architecture", /عقار|real estate|تصميم معماري|architect|view|مقاولات/i],
  ["Electronics", /إلكترونيات|الكترونيات|electronic|جوال|mobile phones|devices/i],
];

function industryFor(text: string): string {
  let best = "";
  let bestN = 0;
  for (const [name, re] of INDUSTRIES) {
    const n = (text.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g")) ?? []).length;
    if (n > bestN) { best = name; bestN = n; }
  }
  return best || "Retail";
}

function countryFor(url: string, text: string, lang: string): string {
  const host = new URL(url).hostname;
  if (/\.sa$/.test(host) || /-sa\b|ksa/.test(host)) return "Saudi Arabia";
  if (/\.co\.uk$|\.uk$/.test(host)) return "United Kingdom";
  if (/\.eg$/.test(host)) return "Egypt";
  const score = {
    "Saudi Arabia": (text.match(/ر\.س|ريال|SAR|\+966|السعودية|الرياض|جدة|Riyadh|Jeddah|Saudi/g) ?? []).length,
    Egypt: (text.match(/ج\.م|جنيه|EGP|\+20\b|مصر|القاهرة|Egypt|Cairo/g) ?? []).length,
    "United Kingdom": (text.match(/£|GBP|\+44|United Kingdom|London|\bUK\b/g) ?? []).length,
    "United Arab Emirates": (text.match(/د\.إ|درهم|AED|\+971|الإمارات|دبي|Dubai|UAE/g) ?? []).length,
    Kuwait: (text.match(/د\.ك|KWD|\+965|الكويت|Kuwait/g) ?? []).length,
  };
  const [top] = Object.entries(score).sort((a, b) => b[1] - a[1]);
  if (top[1] > 0) return top[0];
  return lang.startsWith("ar") ? "Saudi Arabia" : "Unknown";
}

async function extractContent(page: Page) {
  return page.evaluate(() => {
    const meta = (sel: string) => document.querySelector<HTMLMetaElement>(sel)?.content?.trim() ?? "";
    const abs = (u: string | null | undefined) => {
      if (!u) return null;
      try { return new URL(u, location.href).href; } catch { return null; }
    };
    const title = document.title.trim();
    const description = meta('meta[name="description"]') || meta('meta[property="og:description"]');
    const ogImage = abs(meta('meta[property="og:image"]') || meta('meta[name="twitter:image"]'));
    const siteName = meta('meta[property="og:site_name"]') || meta('meta[name="application-name"]');

    const iconEl =
      document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]') ??
      document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    const favicon = abs(iconEl?.getAttribute("href")) ?? abs("/favicon.ico");

    const logoImg = Array.from(document.querySelectorAll<HTMLImageElement>("header img, nav img, img, salla-logo img"))
      .filter((i) => i.getBoundingClientRect().top < 260)
      .find((i) => /logo|brand|شعار/i.test(`${i.className} ${i.alt} ${i.src} ${i.id} ${i.parentElement?.className ?? ""}`));
    const logoAny = logoImg ?? document.querySelector<HTMLImageElement>("header img");
    const logo = abs(logoAny?.currentSrc || logoAny?.src) ;
    const logoAlt = logoAny?.alt?.trim() ?? "";

    const navTexts = Array.from(
      document.querySelectorAll<HTMLElement>(
        'header nav a, nav a, header a, [class*="menu"] a, [class*="nav"] a, salla-menu a, .main-menu a',
      ),
    )
      .map((a) => (a.innerText || a.textContent || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 1 && t.length < 32);
    const headings = Array.from(document.querySelectorAll<HTMLElement>("main h2, main h3, section h2, h2"))
      .map((h) => (h.innerText || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 1 && t.length < 48)
      .slice(0, 20);

    return {
      title,
      description,
      ogImage,
      siteName,
      favicon,
      logo,
      logoAlt,
      lang: (document.documentElement.lang || "").toLowerCase(),
      dir: document.documentElement.dir || getComputedStyle(document.body).direction,
      navTexts,
      headings,
      text: (document.body?.innerText ?? "").slice(0, 20000),
      html: document.documentElement.outerHTML.slice(0, 400000),
      globals: {
        salla: typeof (window as unknown as { salla?: unknown }).salla !== "undefined",
        zid: typeof (window as unknown as { zid?: unknown }).zid !== "undefined",
        shopify: typeof (window as unknown as { Shopify?: unknown }).Shopify !== "undefined",
      },
    };
  });
}

const NAV_NOISE = new RegExp(
  [
    "الرئيسية", "home", "تسجيل", "login", "sign ?in", "account", "حسابي", "السلة", "cart", "بحث", "search",
    "اتصل", "contact", "تواصل", "من نحن", "about", "سياسة", "policy", "privacy", "الشروط", "terms",
    "المدونة", "blog", "faq", "الأسئلة", "عربي", "english", "ar$", "en$", "العملة", "currency", "wishlist",
    "المفضلة", "تتبع", "track", "shop all", "عرض الكل", "view all", "المزيد", "more", "الدخول", "skip",
    "menu", "القائمة", "^الأقسام$", "^الاقسام$", "^categories$", "جميع المنتجات", "all products", "^المنتجات$",
    "^products$", "^shop$", "password", "@", "[٠-٩]", "^المتجر$", "الاستبدال", "الاسترجاع", "refund", "shipping", "الشحن", "إغلاق", "close", "ر\\.س", "sar", "\\d",
  ].join("|"),
  "i",
);

function cleanCategories(navTexts: string[]): string[] {
  const out: string[] = [];
  for (const t of navTexts) {
    if (NAV_NOISE.test(t)) continue;
    if (out.some((o) => o.toLowerCase() === t.toLowerCase())) continue;
    out.push(t);
    if (out.length >= 8) break;
  }
  return out;
}

function storeName(c: { siteName: string; title: string; logoAlt: string }, url: string): string {
  const fromTitle = c.title.split(/\s[|\-–—:]\s|\s?\|\s?/).map((s) => s.trim()).filter(Boolean);
  const candidates = [c.siteName, c.logoAlt, fromTitle.at(-1), fromTitle[0]]
    .map((s) => (s ?? "").trim())
    .filter((s) => s && s.length < 40 && !/^(logo|شعار|home|الرئيسية)$/i.test(s));
  return candidates[0] || new URL(url).hostname.replace(/^www\./, "");
}

function draftDescription(p: {
  name: string; platform: Platform; detail?: string; industry: string; country: string; categories: string[]; lang: string;
}): string {
  const platformName: Record<Platform, string> = {
    salla: "Salla", zid: "Zid", shopify: "Shopify", wordpress: p.detail === "WooCommerce" ? "WooCommerce" : "WordPress",
    easyorder: "EasyOrder", rekaz: "Rekaz", custom: "custom code", "vibe-coding": "custom code",
  };
  const where = p.country === "Unknown" ? "" : ` in ${p.country}`;
  const lang = p.lang.startsWith("ar") ? "Arabic-first" : "English";
  return `${lang} ${p.industry.toLowerCase()} site${where}, built on ${platformName[p.platform]}.`;
}

/* ----------------------------------------------------------------- run */

async function scrapeOne(browser: Browser, url: string, attempt: number): Promise<Ok | Fail> {
  const slug = slugFor(url);
  const dctx = await desktopContext(browser);
  const mctx = await mobileContext(browser);
  try {
    const desktop = await dctx.newPage();
    const requests: string[] = [];
    desktop.on("request", (r) => requests.push(r.url()));

    let res: Response | null = null;
    let finalUrl = url;
    try {
      res = await desktop.goto(url, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT });
    } catch (err) {
      const { reason, retry } = classifyNavError(err);
      if (reason === "ssl" || reason === "network") {
        // https failed: try plain http once.
        const httpUrl = url.replace(/^https:/, "http:");
        try {
          res = await desktop.goto(httpUrl, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT });
          finalUrl = httpUrl;
          log(slug, "https failed, http works");
        } catch (err2) {
          const c2 = classifyNavError(err2);
          return { kind: "excluded", retry: c2.retry, item: { url, reason, detail: String((err as Error).message).split("\n")[0] } };
        }
      } else {
        return { kind: "excluded", retry, item: { url, reason, detail: String((err as Error).message).split("\n")[0] } };
      }
    }

    await settle(desktop);
    const bad = await checkPage(desktop, res);
    if (bad) {
      return {
        kind: "excluded",
        retry: false,
        item: { url, reason: bad, detail: bad === "http-error" ? `HTTP ${res?.status()}` : `landed on ${desktop.url()}` },
      };
    }

    await dismissOverlays(desktop);
    const c = await extractContent(desktop);
    const headers = res ? await res.allHeaders() : {};
    const plat = detectPlatform(c.html, headers, requests, c.globals);
    const name = storeName(c, url);
    const categories = cleanCategories(c.navTexts).filter((t) => t !== name && !name.includes(t));
    const industry = industryFor(`${c.title} ${c.description} ${categories.join(" ")} ${c.headings.join(" ")} ${url}`);
    const lang = c.lang || (c.dir === "rtl" ? "ar" : "en");
    const country = countryFor(finalUrl, c.text, lang);

    // Brand: page candidates + logo pixels + first-screen pixels.
    const brand = await pageBrand(desktop);
    const candidates = [...brand.colors];
    if (c.logo) {
      const buf = await fetchBuffer(c.logo);
      if (buf) {
        try {
          for (const p of await imagePalette(buf, 5)) candidates.push({ hex: p.hex, weight: 3 * p.share + 1 });
        } catch { /* unsupported image */ }
      }
    }
    const shot = await desktop.screenshot({ type: "png" });
    for (const p of await imagePalette(shot, 6)) candidates.push({ hex: p.hex, weight: 4 * p.share });

    const mobile = await mctx.newPage();
    await mobile.goto(finalUrl, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT }).catch(() => {});
    await settle(mobile);
    await dismissOverlays(mobile);
    await desktop.evaluate(() => scrollTo(0, 0));
    // Let hero entrances and sliders settle before the first frame.
    await Promise.all([desktop.waitForTimeout(2500), mobile.waitForTimeout(2500)]);
    const images = await captureImages(desktop, mobile, PUBLIC, "projects", slug);

    const project: Project = {
      slug,
      name,
      url: new URL(finalUrl).origin + "/",
      platform: plat.platform,
      platformConfidence: plat.confidence,
      platformSignals: plat.signals,
      ...(plat.detail ? { platformDetail: plat.detail } : {}),
      description: "",
      industry,
      country,
      language: lang,
      categories,
      meta: { title: c.title, description: c.description, ogImage: c.ogImage, logo: c.logo, favicon: c.favicon },
      brand: { colors: rankColors(candidates, 4), fonts: brand.fonts },
      images,
      // Filled by scripts/build-work-data.mts (runs after the scrape).
      delivered: [],
      thumbs: { desktop: "", desktopFull: "", mobile: "" },
      ogImage: "",
      capturedAt: new Date().toISOString(),
    };
    project.description = draftDescription({ ...project, detail: plat.detail, lang });
    log(slug, `ok — ${plat.platform} (${plat.confidence}) ${project.brand.colors.join(" ")}`);
    return { kind: "ok", project };
  } catch (err) {
    const { reason } = classifyNavError(err);
    log(slug, `error on attempt ${attempt}: ${String((err as Error).message).split("\n")[0]}`);
    return { kind: "excluded", retry: true, item: { url, reason, detail: String((err as Error).message).split("\n")[0] } };
  } finally {
    await dctx.close().catch(() => {});
    await mctx.close().catch(() => {});
  }
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}

type Overrides = Record<string, Partial<Pick<Project, "name" | "nameAr" | "description" | "delivered" | "industry" | "country" | "language" | "platform" | "categories">>>;

async function main() {
  const filter = process.argv[2];
  const links = [...new Set(
    (await readFile(path.join(DATA, "project-links.txt"), "utf8"))
      .split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
  )].filter((u) => !filter || u.includes(filter));

  const overrides: Overrides = JSON.parse(
    await readFile(path.join(DATA, "project-overrides.json"), "utf8").catch(() => "{}"),
  );

  const browser = await chromium.launch({
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
    // Some hosts break HTTP/2 for browsers (ERR_HTTP2_PROTOCOL_ERROR): PW_DISABLE_HTTP2=1.
    args: process.env.PW_DISABLE_HTTP2 ? ["--disable-http2"] : [],
  });
  let results = await pool(links, CONCURRENCY, (u) => scrapeOne(browser, u, 1));

  const retry = results.map((r, i) => (r.kind === "excluded" && r.retry ? i : -1)).filter((i) => i >= 0);
  if (retry.length) {
    console.log(`\nRetrying ${retry.length} failed link(s) once…`);
    const again = await pool(retry, 2, (i) => scrapeOne(browser, links[i], 2));
    results = results.map((r, i) => (retry.includes(i) ? again[retry.indexOf(i)] : r));
  }
  await browser.close();

  // When running a subset, merge into the existing files.
  const prev: ProjectsFile | null = filter
    ? JSON.parse(await readFile(path.join(DATA, "projects.json"), "utf8").catch(() => "null"))
    : null;
  const prevExcluded: ExcludedProject[] = filter
    ? JSON.parse(await readFile(path.join(DATA, "excluded.json"), "utf8").catch(() => "[]"))
    : [];

  const touched = new Set(links.map(slugFor));
  const projects: Project[] = prev
    ? Object.values(prev.platforms).flat().filter((p) => !links.some((l) => slugFor(l) === p.slug))
    : [];
  const excluded: ExcludedProject[] = prevExcluded.filter((e) => !touched.has(slugFor(e.url)));

  for (const r of results) {
    if (r.kind === "ok") {
      const o = overrides[r.project.slug] ?? {};
      projects.push({ ...r.project, ...o, ...(o.platform ? { platformConfidence: "high" as const } : {}) });
    } else {
      excluded.push(r.item);
      console.log(`[excluded] ${r.item.url} — ${r.item.reason}: ${r.item.detail}`);
    }
  }

  const platforms = Object.fromEntries(PLATFORMS.map((p) => [p, [] as Project[]])) as ProjectsFile["platforms"];
  for (const p of projects.sort((a, b) => a.name.localeCompare(b.name))) platforms[p.platform].push(p);

  const file: ProjectsFile = { generatedAt: new Date().toISOString(), count: projects.length, platforms };
  await writeFile(path.join(DATA, "projects.json"), JSON.stringify(file, null, 2) + "\n");
  await writeFile(path.join(DATA, "excluded.json"), JSON.stringify(excluded, null, 2) + "\n");

  console.log(`\n${projects.length} projects, ${excluded.length} excluded`);
  for (const p of PLATFORMS) if (platforms[p].length) console.log(`  ${p}: ${platforms[p].length}`);
  const low = projects.filter((p) => p.platformConfidence === "low");
  if (low.length) console.log(`Low confidence: ${low.map((p) => `${p.slug} (${p.platform})`).join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
