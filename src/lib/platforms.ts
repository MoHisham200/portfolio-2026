/**
 * The platforms Mohamed delivers on, in the order the site lists them. Names only:
 * the site gives no per-platform figures (see src/lib/stats.ts).
 */
export type DeliveryId = "wordpress" | "salla" | "zid" | "shopify" | "easyorder" | "rekaz" | "custom";

export type DeliveryPlatform = {
  id: DeliveryId;
  label: string;
  /** Short form for tight places. */
  short: string;
};

export const deliveryPlatforms: readonly DeliveryPlatform[] = [
  { id: "wordpress", label: "WordPress", short: "WordPress" },
  { id: "salla", label: "Salla", short: "Salla" },
  { id: "zid", label: "Zid", short: "Zid" },
  { id: "shopify", label: "Shopify", short: "Shopify" },
  { id: "easyorder", label: "EasyOrder", short: "EasyOrder" },
  { id: "custom", label: "Custom code & vibe coding", short: "Custom code" },
  { id: "rekaz", label: "Rekaz", short: "Rekaz" },
];

export const deliveryPlatform = (id: DeliveryId): DeliveryPlatform => deliveryPlatforms.find((d) => d.id === id)!;
