import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Container from "@/components/ui/Container";
import { useMotion } from "@/lib/motion";

type Commit = {
  hash: string;
  /** The graph in this row: which lane the commit sits on and how the lines run. */
  graph: "main" | "fork" | "branch" | "merge" | "tip";
  refs?: string;
  subject: string;
  body: string;
  /** What lands with this commit, shown like the file list of `git show --stat`. */
  files: string[];
};

// Newest last: the page is read top to bottom, in the order the work happens.
const commits: Commit[] = [
  {
    hash: "a1f3c9e",
    graph: "main",
    subject: "brief: what you sell and who buys it",
    body: "You get a written scope, a timeline and a platform choice before any work starts.",
    files: ["scope.md", "timeline.md", "platform.md"],
  },
  {
    hash: "4b7d02a",
    graph: "fork",
    refs: "feature/your-store",
    subject: "design: the pages that carry the money",
    body: "Home, category, product and checkout, seen on a phone and a laptop first.",
    files: ["home", "category", "product", "checkout"],
  },
  {
    hash: "9c21e6f",
    graph: "branch",
    subject: "build: clean code on your platform",
    body: "A staging link from the first week, so you watch it take shape.",
    files: ["theme/", "sections/", "staging link"],
  },
  {
    hash: "d58a31b",
    graph: "branch",
    subject: "qa: real phones, real orders",
    body: "Payments, shipping, speed and Arabic layout, checked before launch.",
    files: ["payments", "shipping", "speed", "rtl"],
  },
  {
    hash: "7e0f4c2",
    graph: "merge",
    refs: "tag: launch",
    subject: "launch: domain, payments, analytics",
    body: "Your store goes live with payments, shipping and analytics wired up.",
    files: ["domain", "analytics", "handover.md"],
  },
  {
    hash: "f3b9a17",
    graph: "tip",
    refs: "HEAD -> main",
    subject: "support: fixes and small changes",
    body: "I stay on after launch, so a problem has someone to go to.",
    files: ["fixes", "small changes"],
  },
];

function Graph({ kind }: { kind: Commit["graph"] }) {
  const lane = kind === "main" || kind === "merge" || kind === "tip" ? "main" : "branch";
  return (
    <span aria-hidden="true" className="log__graph" data-kind={kind}>
      <i className="log__main" />
      <i className="log__side" />
      {(kind === "fork" || kind === "merge") && (
        <svg viewBox="0 0 28 32" className="log__curve" aria-hidden="true">
          <path pathLength={1} d={kind === "fork" ? "M1 0C1 18 27 14 27 32" : "M27 0C27 18 1 14 1 32"} />
        </svg>
      )}
      <b className="log__dot" data-lane={lane} />
    </span>
  );
}

function Show({ c }: { c: Commit }) {
  return (
    <>
      <p className="font-mono text-xs">
        <span className="text-accent">commit</span> <span className="text-muted">{c.hash}</span>
        {c.refs && <span className="text-accent"> ({c.refs})</span>}
      </p>
      <p className="mt-1 font-mono text-xs text-subtle">Author: Mohamed Hisham</p>
      <p className="mt-4 font-mono text-base">{c.subject}</p>
      <p className="mt-2 text-muted">{c.body}</p>
      <ul className="log__files" aria-label="What lands">
        {c.files.map((f) => (
          <li key={f}>
            <span aria-hidden="true" className="text-accent">
              +
            </span>{" "}
            {f}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * How a project runs, drawn as `git log --graph`. The lime line on the main lane
 * draws from the first commit to HEAD with the scroll, carrying a HEAD tag; each
 * branch segment draws as its row comes in. Pointing at a commit (or focusing,
 * or tapping it) lights its branch and opens its `git show`: in a pane beside the
 * log on wide screens, under the row on phones.
 */
export default function GitLog() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const intent = useRef(0);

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
        const ol = list.current;
        const head = ol?.querySelector<HTMLElement>(".log__head");
        gsap.fromTo(
          ".log__progress",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            // clamp(): the end is always reachable, even with the log near the page end.
            scrollTrigger: {
              trigger: ".log__progress",
              start: "clamp(top 75%)",
              end: "clamp(bottom 75%)",
              scrub: true,
              onUpdate: (self) => {
                if (!ol || !head) return;
                const len = parseFloat(ol.style.getPropertyValue("--log-len")) || 0;
                head.style.transform = `translateY(${(self.progress * len).toFixed(1)}px)`;
                head.toggleAttribute("data-home", self.progress > 0.995);
              },
            },
          },
        );
        // Each branch segment draws as its row comes in.
        gsap.utils.toArray<HTMLElement>(".log__row", root.current).forEach((row) => {
          const side = row.querySelector(".log__side");
          const curve = row.querySelector(".log__curve path");
          if (!side && !curve) return;
          const tl = gsap.timeline({
            scrollTrigger: { trigger: row, start: "top 80%", end: "bottom 65%", scrub: true },
          });
          if (curve) tl.fromTo(curve, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none" }, 0);
          if (side && getComputedStyle(side).display !== "none") tl.fromTo(side, { scaleY: 0 }, { scaleY: 1, ease: "none" }, curve ? 0.4 : 0);
        });
        // Line heights change when the web fonts swap in: re-measure the triggers.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  const pick = (i: number, delay = 0) => {
    clearTimeout(intent.current);
    if (!delay) return setActive(i);
    intent.current = window.setTimeout(() => setActive(i), delay);
  };

  return (
    <section ref={root} id="process" aria-labelledby="log-title" className="py-(--section-y)">
      <Container>
        <h2 id="log-title" className="mb-8 max-w-[16ch] text-4xl md:mb-12">
          How a project runs
        </h2>
        <div className="log-wrap">
          <div className="log">
            <p className="border-b border-line px-4 py-3 font-mono text-sm text-muted">
              <span className="text-accent">$</span> git log --graph --reverse
            </p>
            <ol ref={list} className="relative py-2 pr-4 pl-12" onPointerLeave={() => clearTimeout(intent.current)}>
              <span aria-hidden="true" className="log__progress" />
              <span aria-hidden="true" className="log__head">
                HEAD
              </span>
              {commits.map((c, i) => {
                const on = i === active;
                return (
                  <li key={c.hash} className="log__row" data-on={on ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                    <Graph kind={c.graph} />
                    <div className="min-w-0">
                      <button
                        type="button"
                        className="log__commit"
                        aria-expanded={on}
                        aria-controls={`log-show-${c.hash}`}
                        onClick={() => pick(i)}
                        onFocus={() => pick(i)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && pick(i, 120)}
                      >
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                          <span className="text-subtle">{c.hash}</span>
                          {c.refs && <span className="text-accent">({c.refs})</span>}
                        </span>
                        <span className="mt-1.5 block font-mono text-base break-words">{c.subject}</span>
                      </button>
                      <div id={`log-show-${c.hash}`} className="log__detail" inert={!on}>
                        <div>
                          <div className="pb-4">
                            <Show c={c} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <aside className="log__pane" aria-live="polite" aria-label="git show">
            <p className="border-b border-line px-5 py-3 font-mono text-sm text-muted">
              <span className="text-accent">$</span> git show {commits[active].hash}
            </p>
            <div key={active} className="log__pane-in px-5 py-5">
              <Show c={commits[active]} />
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
