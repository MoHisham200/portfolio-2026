/**
 * POST /api/contact: the Contact page's project builder. Validates the brief,
 * drops bots (honeypot + time-to-fill), rate-limits by IP, and emails it to
 * Mohamed through Resend.
 *
 * Env (.env.local locally, Vercel project settings when deployed):
 *   RESEND_API_KEY  required
 *   CONTACT_TO      where briefs go (defaults to the address on the site)
 *   CONTACT_FROM    the sender; onboarding@resend.dev until a domain is verified
 */
import { Resend } from "resend";
import { EMAIL, problems, briefText, type Brief } from "../src/lib/brief.js";

const TO = process.env.CONTACT_TO || "mohisham260@gmail.com";
const FROM = process.env.CONTACT_FROM || "Portfolio contact <onboarding@resend.dev>";

/* A small per-instance limit: 5 briefs per IP per 10 minutes. Serverless
 * instances do not share memory, so this stops a burst, not a determined sender. */
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW)) hits.delete(k);
  return recent.length > LIMIT;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

function read(raw: unknown): { brief?: Brief; error?: string; bot?: boolean } {
  if (!raw || typeof raw !== "object") return { error: "The form data did not arrive." };
  const r = raw as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "");

  // Bots: a filled honeypot, or a form "filled" faster than a person can.
  if (str("website", 200)) return { bot: true };
  const started = Number(r.startedAt);
  if (Number.isFinite(started) && Date.now() - started < 3000) return { bot: true };

  const brief: Brief = {
    type: str("type", 60),
    platform: str("platform", 60),
    timeline: str("timeline", 60),
    message: str("message", 3000),
    name: str("name", 100),
    contact: str("contact", 200),
  };
  const first = Object.values(problems(brief))[0];
  if (first) return { error: first };
  return { brief };
}

export default {
  async fetch(request: Request) {
    if (request.method !== "POST") return json(405, { ok: false, error: "POST only." });

    const key = process.env.RESEND_API_KEY;
    if (!key) return json(503, { ok: false, error: "Email is not set up on the server yet." });

    const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
    if (limited(ip)) return json(429, { ok: false, error: "Too many messages in a short time. Try WhatsApp instead." });

    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return json(400, { ok: false, error: "The form data did not arrive." });
    }
    const { brief, error, bot } = read(raw);
    // A bot gets the same answer as a person, so it learns nothing.
    if (bot) return json(200, { ok: true });
    if (!brief) return json(400, { ok: false, error });

    const text = briefText(brief);
    const isEmail = EMAIL.test(brief.contact);
    const resend = new Resend(key);
    const { data, error: sendError } = await resend.emails.send({
      from: FROM,
      to: [TO],
      subject:
        brief.kind === "message"
          ? `Message from the site assistant, from ${brief.name}`
          : `New project: ${brief.type} on ${brief.platform}, from ${brief.name}`,
      text,
      html: `<pre style="font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap">${esc(text)}</pre>`,
      ...(isEmail ? { replyTo: brief.contact } : {}),
    });
    if (sendError || !data) {
      console.error("resend", sendError);
      return json(502, { ok: false, error: "The email service did not accept the message." });
    }
    return json(200, { ok: true, id: data.id });
  },
};
