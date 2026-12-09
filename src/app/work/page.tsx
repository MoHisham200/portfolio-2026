import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Tag from "@/components/ui/Tag";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description:
    "Stores and sites by Mohamed Hisham, grouped by platform: Salla, Zid, Shopify, WordPress, EasyOrder, Rekaz, custom code and vibe coding.",
  path: "/work",
});

const platforms = ["Salla", "Zid", "Shopify", "WordPress", "EasyOrder", "Rekaz", "Custom code", "Vibe coding"];

export default function WorkPage() {
  return (
    <PageHero
      title="Work, grouped by platform."
      lead="Each project is shown in its own brand, with desktop and mobile views and a link to the live store."
    >
      <ul className="flex flex-wrap gap-2" aria-label="Platforms">
        {platforms.map((p) => (
          <li key={p}>
            <Tag>{p}</Tag>
          </li>
        ))}
      </ul>
    </PageHero>
  );
}
