import { site } from "./site.ts";

/**
 * The web app manifest, in one place: `scripts/postbuild.mts` writes it into the
 * static output and `npm run dev` serves it (scripts/vite-api.ts), so the
 * `<link rel="manifest">` in root.tsx resolves to JSON in both, not the HTML shell.
 */
export const manifest = {
  name: `${site.name} — ${site.role}`,
  short_name: "MH",
  description: site.description,
  start_url: "/",
  display: "standalone",
  background_color: "#0B0C0B",
  theme_color: "#0B0C0B",
  icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }],
};

export const manifestJson = () => `${JSON.stringify(manifest)}\n`;
