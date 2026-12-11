import Image from "next/image";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import CopyEmail from "@/components/ui/CopyEmail";
import CairoClock from "@/components/layout/CairoClock";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { Copy } from "@/components/icons/ui";
import { site, socials } from "@/lib/site";
import photo from "../../../public/images/me/contact.webp";

const whatsapp = `${site.whatsapp}?text=${encodeURIComponent("Hi Mohamed, I'd like to talk about a store.")}`;
const profiles = ["LinkedIn", "GitHub", "Instagram", "Facebook"].map((l) => socials.find((s) => s.label === l)!);

/**
 * Compact on purpose: the form should start on the first screen. One line, the
 * status of the person on the other end, and the fast ways to reach them.
 */
export default function Intro() {
  return (
    <section data-scene="field" data-pointer aria-labelledby="contact-title" className="pt-24 pb-8 md:pt-32 md:pb-12">
      <Container className="flex flex-col gap-8">
        <div className="contact-head">
          {/* Cropped in on a small source (576px wide): the picture is drawn 245px at most. */}
          <div className="contact-head__photo">
            <Image
              src={photo}
              alt="Mohamed Hisham in a black suit"
              sizes="245px"
              quality={90}
              placeholder="blur"
              loading="eager"
            />
          </div>
          <h1 id="contact-title" className="contact-head__title">
            Tell me about the store you want.
          </h1>
          <ul className="contact-head__status">
            {/* TODO(Mohamed): switch this off when you are fully booked. */}
            <li className="flex items-center gap-2 text-text">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              Available for projects
            </li>
            <li>
              <CairoClock className="text-text" /> in Cairo
            </li>
            <li>Replies within 24h</li>
          </ul>
        </div>

        <div role="group" aria-label="Reach me directly" className="contact-lane">
          <Button href={whatsapp} size="lg" className="contact-wa">
            <span className="flex items-center gap-2.5">
              <BrandIcon name="whatsapp" />
              Message me on WhatsApp
            </span>
          </Button>

          <div className="contact-mail">
            <a href={`mailto:${site.email}`} className="flex min-h-12 min-w-0 items-center">
              <span className="link-draw truncate [--link-line:var(--accent)]">{site.email}</span>
            </a>
            <CopyEmail className="contact-icon">
              <Copy className="size-4" />
              <span className="sr-only">Copy email address</span>
            </CopyEmail>
          </div>

          <ul className="flex gap-2">
            {profiles.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor={`${s.label} ↗`}
                  className="contact-icon group"
                >
                  <BrandIcon name={brandFor(s.label)!} label={s.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
