import Container from "@/components/ui/Container";
import Portrait from "@/components/media/Portrait";
import Award from "./Award";

const aboutTalk = "/images/me/about-talk.webp";

/** The feature block: the talk, whole enough to read the screen, and the award beside it. */
export default function Teaching() {
  return (
    <section aria-labelledby="teach-title" className="py-(--section-y)">
      <Container className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col gap-10 lg:col-span-5 lg:justify-between">
          <div className="flex flex-col gap-6">
            <h2 id="teach-title" className="text-4xl">
              I teach this too
            </h2>
            <p className="max-w-[40ch] text-xl text-muted">
              At Moharb Marketing Agency I gave an internal talk, “Vibe Coding and Claude Code: from an idea to a working site”. It runs from
              the idea to Claude, then Claude Code, then VS Code and GitHub.
            </p>
            {/* TODO(Mohamed): the date of the talk, and whether you give it outside Moharb Marketing Agency. */}
          </div>
          <Award />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Portrait
            src={aboutTalk}
            alt="Mohamed Hisham beside a screen showing the closing slide of his vibe coding talk"
            caption="The closing slide, at Moharb Marketing Agency"
            sizes="(min-width: 1440px) 680px, (min-width: 1024px) 48vw, calc(100vw - 2.5rem)"
            position="50% 35%"
            className="aspect-[3/4] w-full"
          />
        </div>
      </Container>
    </section>
  );
}
