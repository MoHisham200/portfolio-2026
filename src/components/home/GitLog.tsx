import { useLayoutEffect, useRef } from "react";
import Container from "@/components/ui/Container";
import { useMotion } from "@/lib/motion";

type Commit = {
  hash: string;
  /** The graph in this row: which lane the commit sits on and how the lines run. */
  graph: "main" | "fork" | "branch" | "merge" | "tip";
  refs?: string;
  subject: string;
  body: string;
};

// Newest last: the page is read top to bottom, in the order the work happens.
const commits: Commit[] = [
  { hash: "a1f3c9e", graph: "main", subject: "brief: what you sell and who buys it", body: "You get a written scope, a timeline and a platform choice before any work starts." },
  { hash: "4b7d02a", graph: "fork", refs: "feature/your-store", subject: "design: the pages that carry the money", body: "Home, category, product and checkout, seen on a phone and a laptop first." },
  { hash: "9c21e6f", graph: "branch", subject: "build: clean code on your platform", body: "A staging link from the first week, so you watch it take shape." },
  { hash: "d58a31b", graph: "branch", subject: "qa: real phones, real orders", body: "Payments, shipping, speed and Arabic layout, checked before launch." },
  { hash: "7e0f4c2", graph: "merge", refs: "tag: launch", subject: "launch: domain, payments, analytics", body: "Your store goes live with payments, shipping and analytics wired up." },
  { hash: "f3b9a17", graph: "tip", refs: "HEAD -> main", subject: "support: fixes and small changes", body: "I stay on after launch, so a problem has someone to go to." },
];

function Graph({ kind }: { kind: Commit["graph"] }) {
  const lane = kind === "main" || kind === "merge" || kind === "tip" ? "main" : "branch";
  return (
    <span aria-hidden="true" className="log__graph" data-kind={kind}>
      <i className="log__main" />
      <i className="log__side" />
      {(kind === "fork" || kind === "merge") && (
        <svg viewBox="0 0 28 32" className="log__curve" aria-hidden="true">
          <path d={kind === "fork" ? "M1 0C1 18 27 14 27 32" : "M27 0C27 18 1 14 1 32"} />
        </svg>
      )}
      <b className="log__dot" data-lane={lane} />
    </span>
  );
}

/**
 * How a project runs, drawn as `git log --graph`. One lime line runs down the main
 * lane from the first commit's dot to the last one (HEAD) and draws with the scroll.
 * Its top and length are measured from the dots themselves, again whenever the list
 * changes size (viewport, wrapping, the web fonts arriving), so it always ends on HEAD.
 */
export default function GitLog() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const measure = () => {
      const dots = ol.querySelectorAll<HTMLElement>(".log__dot");
      if (dots.length < 2) return;
      const top = ol.getBoundingClientRect().top;
      const center = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 - top;
      };
      const first = center(dots[0]);
      ol.style.setProperty("--log-top", `${first}px`);
      ol.style.setProperty("--log-len", `${center(dots[dots.length - 1]) - first}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".log__progress",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            // clamp(): the end is always reachable, even with the log near the page end.
            scrollTrigger: { trigger: ".log__progress", start: "clamp(top 75%)", end: "clamp(bottom 75%)", scrub: true },
          },
        );
        // Line heights change when the web fonts swap in: re-measure the trigger.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} data-scene="rain" aria-labelledby="log-title" className="py-(--section-y)">
      <Container className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="log-title" className="max-w-[12ch] text-4xl lg:sticky lg:top-32">
            How a project runs
          </h2>
        </div>
        <div className="log lg:col-span-8">
          <p className="border-b border-line px-4 py-3 font-mono text-sm text-muted">
            <span className="text-accent">$</span> git log --graph --reverse
          </p>
          <ol ref={list} className="relative px-4 py-2">
            <span aria-hidden="true" className="log__progress" />
            {commits.map((c) => (
              <li key={c.hash} className="log__row">
                <Graph kind={c.graph} />
                <div className="min-w-0 py-4">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                    <span className="text-subtle">{c.hash}</span>
                    {c.refs && <span className="text-accent">({c.refs})</span>}
                  </p>
                  <p className="mt-1.5 font-mono text-base break-words">{c.subject}</p>
                  <p className="mt-1.5 max-w-[56ch] text-sm text-muted">{c.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
