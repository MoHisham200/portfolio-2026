import type { Project } from "@/types/project";
import type { DeliveryId } from "@/lib/platforms";
import { brandTint, COUNTRY_CODE, hostOf, platformId, platformLabel } from "./work";

/** What a project card or index row needs: built on the server, small enough to send to the client. */
export type CardData = {
  slug: string;
  name: string;
  nameAr?: string;
  industry: string;
  country: string;
  countryCode: string;
  year?: number;
  platform: DeliveryId;
  platformLabel: string;
  url: string;
  host: string;
  accent: string;
  second: string;
  thumbs: Project["thumbs"];
};

export function toCard(p: Project): CardData {
  const t = brandTint(p);
  return {
    slug: p.slug,
    name: p.name,
    ...(p.nameAr ? { nameAr: p.nameAr } : {}),
    industry: p.industry,
    country: p.country,
    countryCode: COUNTRY_CODE[p.country] ?? p.country,
    ...(p.year ? { year: p.year } : {}),
    platform: platformId(p),
    platformLabel: platformLabel(p),
    url: p.url,
    host: hostOf(p.url),
    accent: t.accent,
    second: t.second,
    thumbs: p.thumbs,
  };
}
