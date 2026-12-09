import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import { pageMetadata } from "@/lib/metadata";
import { site, socials } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Mohamed Hisham about a new store, a redesign or front-end work. Email or WhatsApp.",
  path: "/contact",
});

export default function ContactPage() {
  const whatsapp = socials.find((s) => s.label === "WhatsApp")!;
  return (
    <PageHero
      title="Let's build your store."
      lead="Tell me what you sell and where it should run. Email works best; WhatsApp is fine too."
    >
      <Magnetic>
        <Button href={`mailto:${site.email}`} arrow>
          Email me
        </Button>
      </Magnetic>
      <Button href={whatsapp.href} variant="glass">
        WhatsApp me
      </Button>
    </PageHero>
  );
}
