import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Mohamed Hisham: WordPress, e-commerce and front-end developer from Egypt with 5+ years of building online stores. Working remote.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PageHero
      title="Five years of building online stores."
      lead="WordPress and e-commerce developer from Egypt, working remote. I set up stores, build custom themes and front-ends, and lately ship with AI-assisted vibe coding."
    >
      <Button href="/contact" variant="glass" arrow>
        Work with me
      </Button>
    </PageHero>
  );
}
