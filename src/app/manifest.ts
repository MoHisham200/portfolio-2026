import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — ${site.role}`,
    short_name: "MH",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0B0C0B",
    theme_color: "#0B0C0B",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
