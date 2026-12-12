/**
 * The project brief: the options the Contact builder offers and the text it
 * sends. Shared by the page (live preview) and api/contact.ts (validation and
 * the email), so what the visitor sees is exactly what arrives.
 */

export const TYPES = ["New store", "Redesign", "WordPress site", "Custom or vibe-coded app", "Portfolio site"] as const;
export const PLATFORMS = ["Salla", "Zid", "Shopify", "WordPress", "EasyOrder", "Rekaz", "Custom code", "Not sure yet"] as const;
export const TIMELINES = ["As soon as possible", "Within a month", "In 1 to 3 months", "Flexible"] as const;

export type Brief = {
  type: string;
  platform: string;
  timeline: string;
  message: string;
  name: string;
  contact: string;
};

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE = /^\+?[\d\s()-]{8,20}$/;

export const MIN_MESSAGE = 20;

/** Field-level problems, in the words the page shows under each field. */
export function problems(b: Brief): Partial<Record<keyof Brief, string>> {
  const e: Partial<Record<keyof Brief, string>> = {};
  if (!(TYPES as readonly string[]).includes(b.type)) e.type = "Pick the closest one.";
  if (!(PLATFORMS as readonly string[]).includes(b.platform)) e.platform = "Pick a platform, or Not sure yet.";
  if (b.timeline && !(TIMELINES as readonly string[]).includes(b.timeline)) e.timeline = "Pick a timeline.";
  if (b.message.trim().length < MIN_MESSAGE)
    e.message = `A few more words: what you sell and what you need (${MIN_MESSAGE} characters at least).`;
  if (b.name.trim().length < 2) e.name = "Add your name so I know who I'm replying to.";
  const c = b.contact.trim();
  if (!EMAIL.test(c) && !PHONE.test(c)) e.contact = "An email like name@company.com, or a WhatsApp number with its country code.";
  return e;
}

/** The brief as plain text lines: the preview shows them, the email carries them. */
export function briefLines(b: Brief): string[] {
  return [
    `Project:  ${b.type || "…"}`,
    `Platform: ${b.platform || "…"}`,
    `Timeline: ${b.timeline || "Not set"}`,
    "",
    ...(b.message.trim() ? b.message.trim().split("\n") : ["…"]),
    "",
    b.name.trim() || "…",
    b.contact.trim() || "…",
  ];
}

export const briefText = (b: Brief) => briefLines(b).join("\n");
