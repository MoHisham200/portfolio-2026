import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import Portrait from "@/components/media/Portrait";
import HeroIntro from "@/components/home/HeroIntro";
import { site } from "@/lib/site";

const aboutMain = "/images/me/about-main.webp";

const contents = [
  { id: "story", label: "Story" },
  { id: "experience", label: "Experience" },
  { id: "toolkit", label: "Skills" },
  { id: "how", label: "How I work" },
];

/**
 * The opening: a photograph sized to the screen (never taller than the fold), the
 * name, the role and a short intro beside it. Hover the photo: it zooms a little
 * and its caption rises.
 */
export default function Opening() {
  return (
    <section data-scene="blueprint" aria-labelledby="about-title" className="pt-24 pb-(--section-y) md:pt-28">
      <Container className="about-open">
        <div className="about-open__photo">
          <Portrait
            hero
            src={aboutMain}
            alt="Mohamed Hisham in a black suit at an evening event, smiling, with lit arches behind him"
            caption="Mohamed, at an evening event"
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 360px, calc(100vw - 2.5rem)"
            position="50% 28%"
            className="h-full w-full"
          />
        </div>

        <div className="about-open__text">
          <SplitReveal as="h1" className="about-name">
            <span id="about-title">{site.name}</span>
          </SplitReveal>
          <HeroIntro className="flex flex-col gap-6" delay={0.4}>
            <p data-hero-item className="about-open__role">
              WordPress &amp; E-commerce Developer <span className="text-subtle">/</span> Vibe coder
            </p>
            <p data-hero-item className="max-w-[38ch] text-xl text-text">
              From Egypt, I build online stores and company sites for brands across Saudi Arabia and the
              Gulf, and I check every page on a phone first.
            </p>
            <nav data-hero-item aria-label="On this page" className="border-t border-line pt-3">
              <ul className="flex flex-wrap gap-x-6">
                {contents.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} className="flex min-h-11 items-center text-muted transition-colors duration-200 ease-out-soft hover:text-text">
                      <span className="link-draw">{c.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </HeroIntro>
        </div>
      </Container>
    </section>
  );
}
