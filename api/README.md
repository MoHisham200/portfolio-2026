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

Planned: the contact form and the assistant.
