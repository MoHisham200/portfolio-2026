import type { Project } from "@/types/project";
import { brandTint, COUNTRY_CODE, hostOf, isWoo, platformLabel } from "./work";

/** What a project card needs: built on the server, small enough to send to the client. */
export type CardData = {
  slug: string;
  name: string;
  nameAr?: string;
  industry: string;
  country: string;
  countryCode: string;
  platform: Project["platform"];
  woo: boolean;
  platformLabel: string;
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
    platform: p.platform,
    woo: isWoo(p),
    platformLabel: platformLabel(p),
    host: hostOf(p.url),
    accent: t.accent,
    second: t.second,
    thumbs: p.thumbs,
  };
}
