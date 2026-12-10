import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import ContactHero from "@/components/contact/ContactHero";
import ContactCards from "@/components/contact/ContactCards";
import ContactForm from "@/components/contact/ContactForm";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Mohamed Hisham about a new store, a redesign, a WordPress site or custom front-end work. Email, WhatsApp, LinkedIn or the project form.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Stack>
      <StackUnder>
        <ContactHero />
      </StackUnder>
      <StackOver>
        <section id="brief" data-scene="grid-calm" aria-label="Ways to reach me" className="py-(--section-y)">
          <Container className="grid gap-14 lg:grid-cols-12 lg:gap-6">
            <div className="flex flex-col gap-6 lg:col-span-4">
              <h2 className="text-2xl">Reach me directly.</h2>
              <ContactCards />
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <ContactForm />
            </div>
          </Container>
        </section>
      </StackOver>
    </Stack>
  );
}
