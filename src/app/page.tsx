import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

export default function HomePage() {
  return (
    <PageHero
      title="Online stores and front-ends, built to sell."
      lead="I'm Mohamed Hisham, a WordPress and e-commerce developer in Egypt. Five years of Salla, Zid, Shopify and WordPress stores, plus custom code and vibe-coded builds."
    >
      <Magnetic>
        <Button href="/work" arrow>
          See the work
        </Button>
      </Magnetic>
      <Button href="/about" variant="ghost">
        About me
      </Button>
    </PageHero>
  );
}
