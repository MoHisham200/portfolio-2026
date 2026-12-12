"use client";

import { useRef } from "react";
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

/** How a project runs, drawn as `git log --graph`. The lines draw with the scroll. */
export default function GitLog() {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".log__row", root.current).forEach((row) => {
          gsap.fromTo(
            row.querySelector(".log__graph"),
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: row, start: "clamp(top 80%)", end: "clamp(bottom 80%)", scrub: true } },
          );
        });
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
          <ol className="px-4 py-2">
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
