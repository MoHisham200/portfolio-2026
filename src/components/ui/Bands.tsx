import BrandIcon from "@/components/icons/BrandIcon";
import Marquee, { type MarqueeItem } from "./Marquee";

const code = (
  <span aria-hidden="true" className="font-mono text-[0.8em] text-accent">
    {"</>"}
  </span>
);

/** The platforms, with their marks. Names only, no figures. */
const platforms: MarqueeItem[] = [
  { key: "salla", label: "Salla", icon: <BrandIcon name="salla" className="marquee__mark" /> },
  { key: "zid", label: "Zid", icon: <BrandIcon name="zid" className="marquee__mark" /> },
  { key: "shopify", label: "Shopify", icon: <BrandIcon name="shopify" className="marquee__mark" /> },
  { key: "wordpress", label: "WordPress", icon: <BrandIcon name="wordpress" className="marquee__mark" /> },
  { key: "easyorder", label: "EasyOrder", icon: <BrandIcon name="easyorder" className="marquee__mark" /> },
  { key: "rekaz", label: "Rekaz", icon: <BrandIcon name="rekaz" className="marquee__mark" /> },
  { key: "custom", label: "Custom code", icon: code },
  { key: "vibe", label: "Vibe coding", icon: <BrandIcon name="claudecode" className="marquee__mark" /> },
];

/** What the work is, in the site's own words (ServiceList and data/services.json). */
const services: MarqueeItem[] = [
  "Online stores",
  "WordPress and WooCommerce",
  "Custom code and vibe coding",
  "Portfolio websites",
  "Landing pages",
  "Service websites",
  "Dashboards",
  "Standalone platforms",
].map((label) => ({ key: label, label }));

export function PlatformBand({ className = "" }: { className?: string }) {
  return <Marquee items={platforms} label="Platforms I build on" size="lg" duration={46} className={className} />;
}

export function ServiceBand({ className = "", direction = 1 }: { className?: string; direction?: 1 | -1 }) {
  return <Marquee items={services} label="What I build" duration={52} direction={direction} className={className} />;
}
