/**
 * GET /api/health: a minimal function that proves the /api wiring, locally
 * (npm run dev) and on Vercel. Safe to keep; the contact form and the assistant
 * will live next to it.
 */
export default {
  fetch(request: Request) {
    return Response.json({ ok: true, method: request.method, time: new Date().toISOString() });
  },
};
