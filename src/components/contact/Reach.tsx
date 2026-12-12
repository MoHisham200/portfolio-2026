import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import CopyEmail from "@/components/ui/CopyEmail";
import HeroIntro from "@/components/home/HeroIntro";
import BrandIcon, { brandColor, brandFor, type BrandName } from "@/components/icons/BrandIcon";
import { ArrowRight, Copy, External } from "@/components/icons/ui";
import { site, socials } from "@/lib/site";

const whatsapp = `${site.whatsapp}?text=${encodeURIComponent("Hi Mohamed, I'd like to talk about a project.")}`;
const profiles = ["LinkedIn", "GitHub", "Instagram", "Facebook"].map((l) => socials.find((s) => s.label === l)!);

/** A profile's own colour, for the hover edge and glow. */
const tint = (b: BrandName) => ({ "--tint": brandColor(b) }) as CSSProperties;

/**
 * The first screen: one line, whether I'm taking work, and every way to reach me
 * as a big key. WhatsApp leads (it opens with a message already written); email
 * can be opened or copied. The field behind reacts to the pointer.
 */
export default function Reach() {
  return (
    <section data-scene="field" data-pointer aria-labelledby="contact-title" className="reach">
      <Container className="reach__grid">
        <HeroIntro className="reach__head" delay={0.1}>
          {/* TODO(Mohamed): switch the status off when you are fully booked. */}
          <p data-hero-item className="reach__status">
            Available for projects
          </p>
          <h1 data-hero-item id="contact-title" className="reach__title">
            Tell me what you want to build.
          </h1>
          <p data-hero-item className="reach__sub">
            Egypt, working remote. Replies within 24 hours.
          </p>
        </HeroIntro>

        <ul aria-label="Ways to reach me" className="reach__keys">
          <li className="reach__key-wrap reach__key-wrap--wa">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="reach-key reach-key--wa" style={tint("whatsapp")}>
              <BrandIcon name="whatsapp" className="size-7" />
              <span className="reach-key__name">WhatsApp</span>
              <span className="reach-key__note">Opens with a message ready to send</span>
              <ArrowRight className="reach-key__go size-5" />
            </a>
          </li>
          <li className="reach__key-wrap reach__key-wrap--mail">
            <div className="reach-key reach-key--mail">
              <a href={`mailto:${site.email}`} className="reach-key__mail">
                <span className="reach-key__name">Email</span>
                <span className="reach-key__note">{site.email}</span>
              </a>
              <CopyEmail className="reach-key__copy">
                <Copy className="size-4" />
                <span>Copy</span>
              </CopyEmail>
            </div>
          </li>
          {profiles.map((s) => {
            const brand = brandFor(s.label)!;
            return (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reach-key reach-key--small group"
                  style={tint(brand)}
                >
                  <BrandIcon name={brand} className="size-6" />
                  <span className="reach-key__name">{s.label}</span>
                  <External className="reach-key__go size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
