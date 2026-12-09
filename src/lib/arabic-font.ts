import { Readex_Pro } from "next/font/google";

/**
 * Arabic brand names only. Readex Pro is a geometric Arabic/Latin family whose
 * wide, open forms sit well next to Bricolage Grotesque. Arabic subset only and
 * not preloaded: its @font-face carries an Arabic unicode-range, so the file is
 * fetched only when an Arabic glyph is actually rendered.
 */
export const arabic = Readex_Pro({
  subsets: ["arabic"],
  weight: "variable",
  display: "swap",
  preload: false,
  fallback: ["Segoe UI", "Tahoma", "sans-serif"],
});
