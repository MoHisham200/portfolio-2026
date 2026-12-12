# /api — Vercel Functions

One file per endpoint: `api/contact.ts` is served at `/api/contact`.
Use the Web-standard form Vercel recommends:

```ts
export default {
  async fetch(request: Request) {
    return Response.json({ ok: true });
  },
};
```

Named method exports (`export function POST(request: Request)`) work too.

- **Deployed:** Vercel picks up every file here as a function (Node.js runtime).
- **Locally:** `npm run dev` runs them through a small Vite middleware
  (`scripts/vite-api.ts`), so no Vercel CLI is needed on Windows. Secrets go in
  `.env.local` (read with `process.env.NAME`; never prefix them with `VITE_`,
  which would put them in the browser bundle).

## Endpoints

- **`/api/contact`** (POST): the Contact brief, emailed with [Resend](https://resend.com).
  - Env: `RESEND_API_KEY` (required), `CONTACT_TO` (default the site email),
    `CONTACT_FROM` (default `onboarding@resend.dev`, which only delivers to the
    Resend account's own email; set it to an address on a verified domain later).
  - Checks: the same validation as the page (`src/lib/brief.ts`), a honeypot field
    (`website`) and a 3-second minimum fill time (bots get a quiet `200`), and
    5 messages per IP per 10 minutes (in memory, per instance).
  - Answers: `200 {ok, id}`, `400` invalid, `405` not POST, `429` too many,
    `502` Resend refused, `503` no key. The reply-to is the sender when they gave an email.
- **`/api/health`**: a liveness check.

Planned: the assistant.
