import Container from "@/components/ui/Container";
import { deliveryPlatform, type DeliveryId } from "@/lib/platforms";
import { getProject, hostOf, workHref } from "@/lib/work";
import type { BrandName } from "@/components/icons/BrandIcon";
import PlatformSwitcher, { type SwitchEntry } from "./PlatformSwitcher";

const rows: { id: DeliveryId; brand: BrandName; does: string; picks?: string[] }[] = [
  { id: "salla", brand: "salla", does: "Store setup, Twig theme work and a catalogue that reads well on a phone.", picks: ["ladhaa", "taaboodk-sa", "noviq-sa"] },
  { id: "zid", brand: "zid", does: "Store setup and theme customisation, mobile first.", picks: ["lamabed"] },
  { id: "shopify", brand: "shopify", does: "Liquid theme work, including Arabic right-to-left storefronts.", picks: ["rainbowtoy-store"] },
  { id: "wordpress", brand: "wordpress", does: "Company sites and WooCommerce or Elementor builds your team can edit.", picks: ["elovyn", "alansaf"] },
  { id: "easyorder", brand: "easyorder", does: "Product and order pages ready for campaign traffic.", picks: ["artrea"] },
  { id: "rekaz", brand: "rekaz", does: "Service and booking pages styled to the brand.", picks: ["sparkle-cw", "moosalwasama"] },
  { id: "custom", brand: "claudecode", does: "Built from scratch with React and Claude Code when no platform fits." },
];

const entries: SwitchEntry[] = rows.map(({ id, brand, does, picks = [] }) => ({
  id,
  label: deliveryPlatform(id).short,
  href: workHref(id),
  brand,
  does,
  projects: picks.flatMap((slug) => {
    const p = getProject(slug);
    return p ? [{ slug, name: p.name, url: p.url, host: hostOf(p.url), shot: p.thumbs.desktop }] : [];
  }),
}));

/** Every platform as a tile; the panel beside it shows real stores built on it. */
export default function Platforms() {
  return (
    <section data-scene="grid-calm" aria-labelledby="platforms-title" className="py-(--section-y)">
      <Container>
        <PlatformSwitcher entries={entries} titleId="platforms-title" />
      </Container>
    </section>
  );
}
