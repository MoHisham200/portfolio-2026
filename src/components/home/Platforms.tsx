import Container from "@/components/ui/Container";
import { deliveryPlatform, type DeliveryId } from "@/lib/platforms";
import { projects, showcase } from "@/lib/work";
import type { BrandName } from "@/components/icons/BrandIcon";
import PlatformBoard, { type BoardEntry } from "./PlatformBoard";

const rows: { id: DeliveryId; brand: BrandName; does: string; picks?: string[] }[] = [
  { id: "wordpress", brand: "wordpress", does: "Company sites and WooCommerce or Elementor builds your team can edit.", picks: ["elovyn", "alansaf", "smoucars"] },
  { id: "salla", brand: "salla", does: "Store setup, theme work and a catalogue that reads well on a phone.", picks: ["mujaddid", "ladhaa", "taaboodk-sa"] },
  { id: "zid", brand: "zid", does: "Store setup and theme customisation, mobile first.", picks: ["lamabed"] },
  { id: "shopify", brand: "shopify", does: "Liquid theme work, including Arabic right-to-left storefronts.", picks: ["rainbowtoy-store"] },
  { id: "easyorder", brand: "easyorder", does: "Product and order pages ready for campaign traffic." },
  { id: "custom", brand: "claudecode", does: "Built from scratch with Next.js and Claude Code when no platform fits." },
  { id: "rekaz", brand: "rekaz", does: "Service and booking pages styled to the brand." },
];

function entry({ id, brand, does, picks = [] }: (typeof rows)[number]): BoardEntry {
  const d = deliveryPlatform(id);
  const shots =
    id === "custom"
      ? showcase.map((s) => ({ src: s.thumbs.desktop, alt: `${s.name}'s portfolio` }))
      : picks.flatMap((slug) => {
          const p = projects.find((x) => x.slug === slug);
          return p ? [{ src: p.thumbs.desktop, alt: `${p.name} home page` }] : [];
        });
  return {
    id,
    label: d.short,
    brand,
    does,
    shots,
    hasProjects: projects.some((p) => (id === "custom" ? p.platform === "custom" || p.platform === "vibe-coding" : p.platform === id)),
  };
}

export default function Platforms() {
  return (
    <section data-scene="grid-calm" aria-labelledby="platforms-title" className="py-(--section-y)">
      <Container>
        <h2 id="platforms-title" className="mb-8 max-w-[18ch] text-4xl md:mb-12">
          Whichever platform you sell on
        </h2>
        <PlatformBoard entries={rows.map(entry)} />
      </Container>
    </section>
  );
}
