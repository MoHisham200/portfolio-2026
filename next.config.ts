import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Next 16 only serves declared qualities. 90 is for photographs of people.
  images: { qualities: [75, 90] },
  // Tailwind CSS is small and most visits are first visits: inline it, so the first
  // paint does not wait for a stylesheet request.
  experimental: { inlineCss: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
