import type { Config } from "@react-router/dev/config";
import projectsFile from "./data/projects.json" with { type: "json" };

const slugs = Object.values((projectsFile as { platforms: Record<string, { slug: string }[]> }).platforms)
  .flat()
  .map((p) => p.slug);

/*
 * A static site: no server at runtime. Every route is rendered to HTML at build time
 * (real content for SEO, link previews and the first paint), then hydrates.
 * /404 renders the catch-all route; scripts/postbuild.mts copies it to /404.html,
 * which the host serves for any unknown address.
 */
export default {
  appDirectory: "src/app",
  ssr: false,
  // React Router v8 is out; opting in now keeps that upgrade a version bump.
  future: {
    v8_middleware: true,
    v8_splitRouteModules: true,
    v8_viteEnvironmentApi: true,
    v8_passThroughRequests: true,
    // Not v8_trailingSlashAwareDataRequests: with it, prerendering renders /work as
    // "/work/", so path-aware UI (the header crumb) mismatches on hydration.
  },
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...slugs.map((s) => `/work/${s}`), "/404"];
  },
} satisfies Config;
