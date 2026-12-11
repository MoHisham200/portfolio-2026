import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

/* TODO(Mohamed): these are promises to clients. Keep only the ones you stand behind. */
const principles = [
  {
    title: "You talk to the person writing the code",
    body: "No account managers and no hand-offs. A question goes to the one who can answer it.",
  },
  {
    title: "Phones come first",
    body: "Every page is checked on a phone before the desktop, because that is where most buyers are.",
  },
  {
    title: "Pages stay light",
    body: "Small images, lean scripts and no pile of plugins.",
  },
  {
    title: "You own everything",
    body: "Accounts, code and content stay in your name, with a short hand-over so your team can run it.",
  },
];

/** Education, how I work, and the one action. */
export default function Closing() {
  return (
    <section data-scene="blueprint" className="py-(--section-y)">
      <Container>
        <div className="about-education">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-subtle">Education</h2>
          <p className="font-display text-3xl font-bold">
            Faculty of Computers &amp; Information, Mansoura University
          </p>
          <p className="text-muted">Graduated 2025</p>
        </div>

        <h2 id="how" className="mt-(--section-y) scroll-mt-28 text-4xl">
          How I work
        </h2>
        <ul aria-labelledby="how" className="mt-8 md:mt-12">
          {principles.map((p) => (
            <li key={p.title} className="about-principle">
              <h3 className="text-2xl">{p.title}</h3>
              <p className="max-w-[44ch] text-muted">{p.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col items-start gap-6 md:mt-16 md:flex-row md:items-center md:justify-between">
          <p className="font-display text-3xl font-bold">Have a store in mind?</p>
          <Button href="/contact" size="lg" arrow>
            Tell me about it
          </Button>
        </div>
      </Container>
    </section>
  );
}
