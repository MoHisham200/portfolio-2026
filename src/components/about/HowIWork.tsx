import Container from "@/components/ui/Container";

const principles = [
  {
    title: "You talk to the person writing the code.",
    body: "No account managers and no hand-offs. A question goes straight to the one who knows the answer.",
  },
  {
    title: "Phones first.",
    body: "Most of your buyers shop on a phone, so every page is designed and checked there before the desktop.",
  },
  {
    title: "Fast is a feature.",
    body: "Compressed images, lean scripts and no pile of plugins. A store that opens quickly keeps the buyer it paid to bring in.",
  },
  {
    title: "You own everything.",
    body: "Accounts, code and content sit in your name from day one, with a short hand-over so your team can run it.",
  },
];

export default function HowIWork() {
  return (
    <section id="how" data-scene="blueprint" aria-labelledby="how-title" className="py-(--section-y)">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-6">
        <h2 id="how-title" className="max-w-[10ch] text-4xl lg:col-span-4">
          How I work.
        </h2>
        <ul className="grid gap-x-6 md:grid-cols-2 lg:col-span-8">
          {principles.map((p) => (
            <li key={p.title} className="group flex flex-col gap-3 border-t border-line py-8">
              <span
                aria-hidden="true"
                className="size-1.5 bg-line-strong transition-colors duration-200 group-hover:bg-accent"
              />
              <h3 className="max-w-[18ch] text-2xl">{p.title}</h3>
              <p className="max-w-[44ch] text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
