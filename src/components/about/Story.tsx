import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import { totals } from "@/lib/stats";

/*
 * TODO(Mohamed): review the whole story. Beyond your confirmed facts it only adds
 * a few remarks written in your voice. Worth a sentence each, and missing:
 *  - the year you built your first store, and what it was;
 *  - what pulled you from freelancing into agency work;
 *  - one concrete problem you solved at On Air or Moharb Marketing Agency.
 */
function Chapter({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <article className="about-chapter">
      <h3 className="about-chapter__title">{title}</h3>
      <div className="about-chapter__body">{children}</div>
      <p className="about-chapter__note">{note}</p>
    </article>
  );
}

export default function Story() {
  return (
    <section id="story" data-scene="grid-calm" aria-labelledby="story-title" className="scroll-mt-24 py-(--section-y)">
      <Container>
        <h2 id="story-title" className="sr-only">
          Story
        </h2>

        <Chapter title="How I started" note="Faculty of Computers & Information, Mansoura University. Class of 2025.">
          <p className="about-dropcap">
            I started as a freelancer, building stores for clients while I was still studying Computers and
            Information at Mansoura University. A shop with real orders shows you quickly what matters: the
            product page has to open, and paying has to be easy.
          </p>
        </Chapter>

        <Chapter title="Agency work" note="On Air Marketing Agency, September 2024 to June 2025. Moharb Marketing Agency, since August 2025.">
          <p>In September 2024 I joined On Air Marketing Agency as a WordPress developer, and stayed until June 2025.</p>
          <p>
            Since August 2025 I&apos;ve been at Moharb Marketing Agency, as a WordPress developer and a vibe coder:
            I build sites with AI as well, using Claude Code.
          </p>
        </Chapter>

        <Chapter title="E-commerce at scale" note="Salla, Zid, Shopify, WordPress, WooCommerce, EasyOrder, Rekaz and custom code.">
          <p>
            So far that is {totals.sitesLabel} sites and stores, for clients in Saudi Arabia, Egypt and the Gulf.
            Each platform has its own limits, and knowing them early saves weeks: I can say what the theme already
            does and what needs code before the work starts.
          </p>
        </Chapter>

        {/* TODO(Mohamed): pulled from the first chapter. Approve it, or send the line you would rather lead with. */}
        <figure className="about-quote">
          <blockquote>
            <p>The product page has to open, and paying has to be easy.</p>
          </blockquote>
        </figure>

        <Chapter title="Vibe coding" note="The talk: “Vibe Coding and Claude Code, from an idea to a working site”.">
          <p>
            Now I also build with AI as a working partner. Claude Code takes an idea to a working site quickly;
            Git and a real review step keep it from turning into a mess. I gave an internal talk about exactly
            that at Moharb Marketing Agency.
          </p>
        </Chapter>
      </Container>
    </section>
  );
}
