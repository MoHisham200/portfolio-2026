/**
 * The one place for the delivery figures. Home, Work, About and the footer all
 * read from here. Source: Mohamed's own totals. The projects in
 * data/projects.json are a selected sample of these, not the whole.
 */
export type DeliveryId = "wordpress" | "salla" | "zid" | "shopify" | "easyorder" | "rekaz" | "custom";

export type Delivery = {
  id: DeliveryId;
  label: string;
  /** Short form for tight places. */
  short: string;
  count: number;
};

export const deliveries: readonly Delivery[] = [
  { id: "wordpress", label: "WordPress", short: "WordPress", count: 900 },
  { id: "salla", label: "Salla", short: "Salla", count: 620 },
  { id: "zid", label: "Zid", short: "Zid", count: 210 },
  { id: "shopify", label: "Shopify", short: "Shopify", count: 140 },
  { id: "easyorder", label: "EasyOrder", short: "EasyOrder", count: 80 },
  { id: "custom", label: "Custom code & vibe coding", short: "Custom code", count: 40 },
  { id: "rekaz", label: "Rekaz", short: "Rekaz", count: 30 },
];

const total = deliveries.reduce((sum, d) => sum + d.count, 0);

const format = (n: number) => n.toLocaleString("en-US");

export const totals = {
  /**
   * First year of delivery work, for "since 20XX" on Work.
   * TODO(Mohamed): set the year. Until then Work says "in 5+ years".
   */
  since: null as number | null,
  /** 2,020 */
  sites: total,
  /** "2,000+": rounded down to the nearest hundred. */
  sitesLabel: `${format(Math.floor(total / 100) * 100)}+`,
  yearsLabel: "5+",
  /** Saudi Arabia, Egypt and the Gulf. */
  markets: 3,
  /** The seven rows above, with custom code and vibe coding counted separately. */
  platforms: 8,
};

export const delivery = (id: DeliveryId): Delivery => deliveries.find((d) => d.id === id)!;
export const formatCount = format;
