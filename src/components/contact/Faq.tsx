import { useEffect, useRef, useState } from "react";
import Container from "@/components/ui/Container";
import { prefersReducedMotion } from "@/lib/motion";
import { onFrame } from "@/lib/ticker";

/*
 * TODO(Mohamed): every answer below is a draft written for you to review. Check in
 * particular the delivery times and the support window. No prices, budgets or
 * payment terms anywhere on the site, by decision.
 */
const faq = [
  {
    q: "How long does a project take?",
    a: "It depends on the size and on how ready your content is. A store on a ready theme, with products and photos in hand, is usually a matter of weeks; a custom build takes longer. You get a date with the plan, before any work starts.",
  },
  {
    q: "Which platform should I choose?",
    a: "Salla and Zid fit stores selling mainly in Saudi Arabia. Shopify fits selling across several countries. WordPress with WooCommerce fits when you want full control of the content. EasyOrder suits campaign-driven selling, and Rekaz suits services and bookings. Tell me what you sell and I'll recommend one.",
  },
  {
    q: "Do you build Arabic, right-to-left stores?",
    a: "Yes. Layout, fonts, forms and checkout are checked right-to-left, on a phone as well as on a desktop. Bilingual Arabic and English stores are possible where the platform supports them.",
  },
  {
    q: "What happens after launch?",
    a: "You get a short hand-over so you can add products and edit pages yourself. Faults in what I built are fixed during an agreed period after launch, and ongoing changes can be arranged separately.",
  },
  {
    q: "How do we start?",
    a: "Send the brief above, or a WhatsApp message. I reply within 24 hours with a few questions, then a short plan: what I'll build, on which platform, and by when. Work starts once you agree to the plan.",
  },
];

type Turn = { q: number };

/**
 * Questions as chips on one side; the answer types itself into a conversation on
 * the other, like a chat. Asking again while one is typing finishes it at once.
 * Screen readers get each answer whole; reduced motion shows it whole.
 */
export default function Faq() {
  const [turns, setTurns] = useState<Turn[]>([]);
  // The newest answer is typed straight into the DOM (no React render per character);
  // state only flips once, when it is finished.
  const [done, setDone] = useState(false);
  const typing = useRef<HTMLSpanElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const last = turns.at(-1);
  const full = last ? faq[last.q].a.length : 0;

  // Type the newest answer, on the shared ticker.
  useEffect(() => {
    if (!last || prefersReducedMotion()) return; // ask() shows it whole
    const text = faq[last.q].a;
    let t0 = 0;
    let n = 0;
    const stop = onFrame((now) => {
      t0 ||= now;
      const next = Math.min(full, Math.floor((now - t0) / 9)); // about 110 characters a second
      if (next === n) return;
      n = next;
      if (typing.current) typing.current.textContent = text.slice(0, n);
      // Keep the newest message in view inside the panel (a layout read, so not every frame).
      if (log.current && (n % 12 === 0 || n >= full)) log.current.scrollTop = log.current.scrollHeight;
      if (n >= full) {
        stop();
        setDone(true);
      }
    });
    return stop;
  }, [turns.length, full, last]);

  // A new question: the log moves up to it.
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns.length, done]);

  const ask = (q: number) => {
    setDone(prefersReducedMotion());
    setTurns((t) => [...t.slice(-3), { q }]);
  };

  return (
    <section aria-labelledby="faq-title" className="faqchat">
      <Container className="faqchat__grid">
        <div className="faqchat__side">
          <h2 id="faq-title" className="text-4xl">
            Before you write
          </h2>
          <ul className="faqchat__chips" aria-label="Questions">
            {faq.map((f, i) => (
              <li key={f.q}>
                <button
                  type="button"
                  className="faqchat__chip"
                  aria-pressed={last?.q === i}
                  data-asked={turns.some((t) => t.q === i) || undefined}
                  onClick={() => ask(i)}
                >
                  {f.q}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="faqchat__panel">
          <div className="faqchat__bar">
            <span className="faqchat__who">Mohamed</span>
            <span className="faqchat__meta">Usually replies within 24 hours</span>
          </div>
          <div ref={log} className="faqchat__log" data-lenis-prevent>
            <p className="msg msg--me">Hi. Pick a question and I&apos;ll answer it here.</p>
            {turns.map((t, i) => {
              const isLast = i === turns.length - 1;
              const a = faq[t.q].a;
              return (
                <div key={`${i}-${t.q}`} className="faqchat__turn">
                  <p className="msg msg--you">{faq[t.q].q}</p>
                  <p className="msg msg--me" aria-hidden={isLast || undefined}>
                    {isLast && !done ? <span ref={typing} /> : a}
                    {isLast && !done && <span className="msg__caret" />}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="sr-only" aria-live="polite">
            {last ? faq[last.q].a : ""}
          </p>
        </div>
      </Container>
    </section>
  );
}
