import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import Portrait from "@/components/media/Portrait";
import HeroIntro from "@/components/home/HeroIntro";
import aboutMain from "../../../public/images/me/about-main.webp";
import { site } from "@/lib/site";
import { totals } from "@/lib/stats";

const contents = [
  { id: "numbers", label: "The numbers" },
  { id: "story", label: "Story" },
  { id: "experience", label: "Experience" },
  { id: "toolkit", label: "Skills" },
  { id: "how", label: "How I work" },
];

/** The opening spread: a full-height photograph on one page, the name on the other. */
export default function Opening() {
  return (
    <section data-scene="blueprint" aria-labelledby="about-title" className="pt-24 pb-(--section-y) md:pt-28">
      <Container className="about-spread">
        <div className="about-spread__name">
          <SplitReveal as="h1" className="about-name">
            <span id="about-title">{site.name}</span>
          </SplitReveal>
        </div>

        <div className="about-spread__photo">
          <Portrait
            hero
            src={aboutMain}
            alt="Mohamed Hisham smiling, hands behind his back, in front of a dark curtain"
            caption="Mohamed, in the studio"
            sizes="(min-width: 1440px) 680px, (min-width: 1024px) 48vw, calc(100vw - 2.5rem)"
            position="50% 22%"
            className="h-full w-full"
          />
        </div>

        <HeroIntro className="about-spread__text" delay={0.4}>
          <p data-hero-item className="text-lg text-muted">
            WordPress &amp; E-commerce / <span className="whitespace-nowrap">Front-end Developer</span>
          </p>
          <p data-hero-item className="max-w-[36ch] text-xl text-text">
            I build online stores and the front-ends around them. I&apos;ve spent {totals.yearsLabel} years on
            Salla, Zid, Shopify, WordPress and custom code, and I check every page on a phone first.
          </p>
          <p data-hero-item className="text-muted">
            Based in Egypt, remote for KSA, Egypt and the Gulf.
          </p>
          <nav data-hero-item aria-label="On this page" className="border-t border-line pt-3">
            <ul className="flex flex-wrap gap-x-6">
              {contents.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="flex min-h-11 items-center text-muted hover:text-text">
                    <span className="link-draw">{c.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </HeroIntro>
      </Container>
    </section>
  );
}
