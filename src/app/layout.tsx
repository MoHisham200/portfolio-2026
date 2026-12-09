import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import TransitionProvider from "@/components/transition/TransitionProvider";
import IntroLoader, { introHeadScript } from "@/components/transition/IntroLoader";
import FieldBackground from "@/components/background/FieldBackground";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Cursor from "@/components/cursor/Cursor";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import PersonJsonLd from "@/components/seo/PersonJsonLd";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  // Only the optical-size axis is used ("opsz" 96 on headings); the width axis
  // would roughly double the file for nothing.
  axes: ["opsz"],
  display: "swap",
});

const body = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
});

// Mono is only used for small meta text, so it is not preloaded: it swaps in
// when first needed, and its size-adjusted fallback keeps the swap from shifting.
const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  ...pageMetadata({ description: site.description, path: "/" }),
};

export const viewport: Viewport = {
  themeColor: "#0b0c0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introHeadScript }} />
        <PersonJsonLd />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <FieldBackground />
        <SmoothScroll>
          <TransitionProvider>
            <Header />
            <main id="main" tabIndex={-1} data-page className="relative outline-none">
              {children}
            </main>
            <Footer />
          </TransitionProvider>
        </SmoothScroll>
        <IntroLoader />
        <Cursor />
      </body>
    </html>
  );
}
