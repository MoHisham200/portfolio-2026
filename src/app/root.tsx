import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, isRouteErrorResponse } from "react-router";
import type { Route } from "./+types/root";
import "./globals.css";
import displayFont from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2?url";
import bodyFont from "@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2?url";
import monoFont from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url";
import SmoothScroll from "@/components/providers/SmoothScroll";
import TransitionProvider from "@/components/transition/TransitionProvider";
import IntroLoader, { introHeadScript } from "@/components/transition/IntroLoader";
import SceneEngine from "@/components/background/SceneEngine";
import HoverSystem from "@/components/providers/HoverSystem";
import Toaster from "@/components/ui/Toaster";
import { platformLabel, projects } from "@/lib/work";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Cursor from "@/components/cursor/Cursor";
import Assistant from "@/components/assistant/Assistant";
import PersonJsonLd from "@/components/seo/PersonJsonLd";
import { pageMeta } from "@/lib/metadata";
import ErrorPage from "./error";
import NotFound from "./not-found";

/*
 * Latin files preloaded, as next/font did: display for the headings, body for the
 * text, and mono because chips, buttons and the 404 terminal wrap differently in the
 * fallback (a late swap measurably shifted them: CLS up to 0.1 at 375px).
 * Production only: there postbuild inlines the CSS, so the fonts are used at once.
 * In `npm run dev` Vite injects the CSS from JS after `load`, so a preload is never
 * "used in time" and Chrome warns on every page.
 */
export const links: Route.LinksFunction = () => [
  ...(import.meta.env.PROD ? [displayFont, bodyFont, monoFont] : []).map((href) => ({
    rel: "preload",
    href,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous" as const,
  })),
  { rel: "icon", href: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
  { rel: "icon", href: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
  { rel: "manifest", href: "/manifest.webmanifest" },
];

/** Fallback metadata (the error page); every route exports its own. */
export const meta = () => pageMeta({ path: "/" });

// What the command palette searches: names and a few facts, nothing else.
const paletteProjects = projects.map((p) => ({
  slug: p.slug,
  name: p.name,
  ...(p.nameAr ? { nameAr: p.nameAr } : {}),
  platform: platformLabel(p),
  industry: p.industry,
  country: p.country,
}));
// The transition panel names the destination: a project page shows the project.
const projectNames = Object.fromEntries(projects.map((p) => [p.slug, p.name]));

/** The document shell: shared by every page, the 404 and the error page. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0b0c0b" />
        <meta name="color-scheme" content="dark" />
        <script dangerouslySetInnerHTML={{ __html: introHeadScript }} />
        <Meta />
        <Links />
        <PersonJsonLd />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>
          <TransitionProvider names={projectNames}>
            <Header projects={paletteProjects} />
            {/* The sheet: what a page transition moves (the header stays put). */}
            <div data-page-sheet>
              <main id="main" tabIndex={-1} data-page className="relative outline-none">
                {children}
              </main>
              <Footer />
            </div>
            {/* Mini Mohamed: outside the sheet, so a page transition does not move it. */}
            <Assistant />
          </TransitionProvider>
        </SmoothScroll>
        <SceneEngine />
        <HoverSystem />
        <Toaster />
        <IntroLoader />
        <Cursor />
        {/* No <ScrollRestoration />: TransitionProvider owns scroll (Lenis + sticky layers). */}
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

/** A thrown 404 renders the not-found page; anything else the error page. */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return <ErrorPage error={error} />;
}
