/**
 * Runs the Vercel Functions in /api inside `npm run dev`, so no Vercel CLI is needed
 * locally (it works the same on Windows). Only active in the dev server.
 *
 * /api/hello -> api/hello.ts (or api/hello/index.ts). A function may export
 *   - `default { fetch(request) }`          (Vercel's recommended form), or
 *   - named methods `GET`, `POST`, ...      (Web Request -> Response).
 * Edits are picked up on the next request.
 */
import { existsSync, readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { Readable } from "node:stream";
import { loadEnv, type Plugin, type ViteDevServer } from "vite";
import { manifestJson } from "../src/lib/manifest.ts";

type Handler = (request: Request) => Response | Promise<Response>;

function findFunction(root: string, route: string) {
  const base = path.join(root, "api", route);
  for (const candidate of [`${base}.ts`, `${base}.js`, path.join(base, "index.ts"), path.join(base, "index.js")]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

function toRequest(req: IncomingMessage): Request {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
    else if (v !== undefined) headers.set(k, v);
  }
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  return new Request(url, {
    method: req.method,
    headers,
    body: hasBody ? (Readable.toWeb(req) as ReadableStream) : undefined,
    // Required by Node's fetch for a streamed body.
    ...(hasBody ? { duplex: "half" } : {}),
  } as RequestInit);
}

async function send(res: ServerResponse, response: Response) {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}

export function vercelApi(): Plugin {
  return {
    name: "mh:vercel-api",
    apply: "serve",
    configureServer(server: ViteDevServer) {
      const root = server.config.root;
      // Functions read secrets from process.env, as on Vercel: load .env / .env.local
      // (every key, not only VITE_ ones) without overriding the real environment.
      for (const [k, v] of Object.entries(loadEnv(server.config.mode, root, ""))) {
        if (!k.startsWith("VITE_") && process.env[k] === undefined) process.env[k] = v;
      }
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url ?? "").split("?")[0];
        if (!pathname.startsWith("/api/")) return next();
        const file = findFunction(root, pathname.slice("/api/".length).replace(/\/$/, ""));
        if (!file) {
          res.statusCode = 404;
          res.end("No function at this path");
          return;
        }
        try {
          const mod = await server.ssrLoadModule(file);
          const method = (req.method ?? "GET").toUpperCase();
          const handler: Handler | undefined =
            typeof mod[method] === "function" ? mod[method] : typeof mod.default?.fetch === "function" ? mod.default.fetch : undefined;
          if (!handler) {
            res.statusCode = 405;
            res.end(`${method} not allowed`);
            return;
          }
          await send(res, await handler(toRequest(req)));
        } catch (error) {
          server.ssrFixStacktrace(error as Error);
          console.error(error);
          res.statusCode = 500;
          res.end("Function error (see the terminal)");
        }
      });
    },
  };
}

/**
 * `npm run preview` behaves like the host (Vercel with cleanUrls): /work is served
 * from build/client/work/index.html, and an address with no prerendered page gets
 * build/client/404.html with a 404 status. Without this, Vite falls back to the home
 * page's HTML for every path, which then hydrates as the wrong page.
 */
export function previewNotFound(): Plugin {
  return {
    name: "mh:preview-pages",
    apply: "serve",
    configurePreviewServer(server) {
      const out = path.resolve(server.config.root, "build", "client");
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") return next();
        const [rawPath, query = ""] = (req.url ?? "/").split("?");
        const pathname = decodeURIComponent(rawPath);
        // Files (assets, images, sitemap.xml...) are served as they are.
        if (path.extname(pathname)) return next();
        const page = path.join(pathname, "index.html");
        if (existsSync(path.join(out, page))) {
          req.url = `${page.split(path.sep).join("/")}${query ? `?${query}` : ""}`;
          return next();
        }
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(readFileSync(path.join(out, "404.html")));
      });
    },
  };
}

/** `npm run dev` serves the manifest postbuild writes, so the dev console stays clean. */
export function devManifest(): Plugin {
  return {
    name: "mh:dev-manifest",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/manifest.webmanifest", (_req, res) => {
        res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
        res.end(manifestJson());
      });
    },
  };
}
