import Container from "@/components/ui/Container";
import Portrait from "@/components/media/Portrait";
import aboutTalk from "../../../public/images/me/about-talk.webp";

export default function Story() {
  return (
    <section id="story" data-scene="blueprint" aria-labelledby="story-title" className="py-(--section-y)">
      <Container className="grid gap-12 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col gap-8 md:col-span-6 lg:col-span-5">
          <h2 id="story-title" className="max-w-[14ch] text-4xl">
            From lecture halls to live stores.
          </h2>
          <div className="flex max-w-[60ch] flex-col gap-5 text-lg text-muted">
            <p>
              I started building online stores while I was still studying Computers and Information at
              Mansoura University. By the time I graduated in 2025, that side work had become my full-time
              job.
            </p>
            <p>
              Most of what I build is e-commerce: stores for brands in Saudi Arabia, Egypt and the Gulf, on
              Salla, Zid, Shopify, WordPress and the platforms in between. I care most about the parts a
              buyer feels: how fast a product page opens on a phone, and how few steps it takes to pay.
            </p>
            <p>
              Lately I build with AI as a working partner. At Moharb I gave the team a talk on vibe coding
              with Claude Code: going from an idea to a working site, with Git and a real review step in
              between. <span className="text-text">The tools change. Shipping clean, fast work does not.</span>
            </p>
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7">
          <Portrait
            src={aboutTalk}
            alt="Mohamed Hisham next to a screen showing his vibe coding talk at Moharb"
            caption="Vibe coding with Claude Code, a talk at Moharb"
            sizes="(min-width: 1440px) 680px, (min-width: 768px) 48vw, calc(100vw - 2.5rem)"
            position="60% 40%"
            className="aspect-[4/5] w-full md:sticky md:top-28"
          />
        </div>
      </Container>
    </section>
  );
}
