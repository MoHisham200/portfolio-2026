"use client";

import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { getMotion, loadMotion, prefersReducedMotion } from "@/lib/motion";
import type { SnippetId } from "@/lib/snippets";

/*
 * What each snippet renders, with sample data. The controls change the same
 * values the code reads (a setting, a cart total), so the preview behaves the way
 * the code would.
 */
type Props = { id: SnippetId; part: string | null; onPart: (part: string | null) => void };

type Mark = (name: string) => { "data-part": string; "data-lit": "" | undefined; onPointerEnter: () => void };

export default function Preview({ id, part, onPart }: Props) {
  const mark: Mark = (name) => ({
    "data-part": name,
    "data-lit": part === name ? "" : undefined,
    onPointerEnter: () => onPart(name),
  });
  const Body = { salla: Salla, shopify: Shopify, wordpress: Woo, nextjs: Next }[id];
  return (
    <div className="flex h-full flex-col" onPointerLeave={() => onPart(null)}>
      <p className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-xs text-subtle">
        <span>Preview</span>
        <span>Sample data</span>
      </p>
      <Body mark={mark} />
    </div>
  );
}

function Controls({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line px-4 py-3 text-sm">{children}</div>;
}

function Stepper({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted">{label}</span>
      <button type="button" className="bench__step" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer: ${label}`}>
        −
      </button>
      <output className="min-w-6 text-center font-mono tabular-nums">{value}</output>
      <button type="button" className="bench__step" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More: ${label}`}>
        +
      </button>
    </div>
  );
}

function Product({ n, mark, price }: { n: number; mark?: Mark; price?: boolean }) {
  return (
    <>
      <span {...mark?.("image")} className="bench__thumb" style={{ "--n": n } as CSSProperties} />
      <span {...mark?.("name")} className="mt-2 block text-sm">
        Product {n}
      </span>
      {price && (
        <span {...mark?.("price")} className="block font-mono text-xs text-muted">
          SAR {80 + n * 35}.00
        </span>
      )}
    </>
  );
}

function Salla({ mark }: { mark: Mark }) {
  const [limit, setLimit] = useState(4);
  return (
    <>
      <div {...mark("frame")} className="m-4">
        <div className="flex items-baseline justify-between gap-4">
          <h4 {...mark("title")} className="font-display text-xl font-bold">
            New arrivals
          </h4>
          <span {...mark("all")} className="text-sm text-muted underline">
            Show all
          </span>
        </div>
        <ul {...mark("grid")} className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto">
          {Array.from({ length: limit }, (_, i) => (
            <li key={i} className="w-[34%] shrink-0 snap-start">
              <Product n={i + 1} price />
            </li>
          ))}
        </ul>
      </div>
      <Controls>
        <span {...mark("limit")}>
          <Stepper label="limit" value={limit} set={setLimit} min={1} max={8} />
        </span>
      </Controls>
    </>
  );
}

function Shopify({ mark }: { mark: Mark }) {
  const [heading, setHeading] = useState("New this week");
  const [padding, setPadding] = useState(24);
  return (
    <>
      <div {...mark("frame")} className="mx-4 my-2 rounded-md" style={{ paddingBlock: padding }}>
        <h4 {...mark("title")} className="font-display text-xl font-bold break-words">
          {heading || " "}
        </h4>
        <ul {...mark("grid")} className="mt-3 grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <li key={n}>
              <Product n={n} mark={n === 1 ? mark : undefined} price />
            </li>
          ))}
        </ul>
      </div>
      <Controls>
        <label className="flex items-center gap-2 text-muted">
          heading
          <input className="bench__input" value={heading} maxLength={32} onChange={(e) => setHeading(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-muted">
          padding
          <input type="range" min={0} max={64} step={8} value={padding} onChange={(e) => setPadding(Number(e.target.value))} />
          <span className="w-10 font-mono text-xs tabular-nums">{padding}px</span>
        </label>
      </Controls>
    </>
  );
}

function Woo({ mark }: { mark: Mark }) {
  const [items, setItems] = useState(1);
  const goal = 300;
  const total = items * 95;
  const left = goal - total;
  return (
    <>
      <div {...mark("frame")} className="m-4 flex flex-col gap-3">
        {left <= 0 ? (
          <p {...mark("done")} className="bench__notice" data-kind="success">
            Your order ships free.
          </p>
        ) : (
          <p {...mark("notice")} className="bench__notice">
            Add{" "}
            <strong {...mark("left")} className="font-mono tabular-nums">
              SAR {left}.00
            </strong>{" "}
            more for free shipping.
          </p>
        )}
        {/* The branch that is not running: say when it would. */}
        {left > 0 && mark("done")["data-lit"] === "" && (
          <p {...mark("done")} className="bench__notice text-muted">
            This line runs from SAR {goal}. Raise the quantity to see it.
          </p>
        )}
        {left <= 0 && ["notice", "left"].some((n) => mark(n)["data-lit"] === "") && (
          <p {...mark("notice")} data-lit="" className="bench__notice text-muted">
            This line runs below SAR {goal}. Lower the quantity to see it.
          </p>
        )}
        <div {...mark("goal")} className="h-1.5 overflow-hidden rounded-full bg-surface-3">
          <span className="block h-full origin-left bg-accent transition-transform duration-300 ease-out" style={{ transform: `scaleX(${Math.min(1, total / goal)})` }} />
        </div>
        <dl className="divide-y divide-line border-y border-line text-sm">
          <div className="flex justify-between py-2">
            <dt className="text-muted">Product 1 × {items}</dt>
            <dd className="font-mono tabular-nums">SAR {total}.00</dd>
          </div>
          <div {...mark("total")} className="flex justify-between py-2">
            <dt>Subtotal</dt>
            <dd className="font-mono tabular-nums">SAR {total}.00</dd>
          </div>
        </dl>
      </div>
      <Controls>
        <Stepper label="quantity" value={items} set={setItems} min={1} max={6} />
        <span className="text-subtle">goal: SAR {goal}</span>
      </Controls>
    </>
  );
}

function Next({ mark }: { mark: Mark }) {
  const root = useRef<HTMLUListElement>(null);

  // The snippet's own tween, replayed.
  const play = () => {
    if (prefersReducedMotion()) return;
    const m = getMotion();
    if (!m) {
      loadMotion();
      return;
    }
    const items = root.current?.querySelectorAll("li");
    if (items?.length) m.gsap.fromTo(items, { y: 32, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, overwrite: true });
  };
  useEffect(() => {
    play();
  }, []);

  return (
    <>
      <div {...mark("frame")} className="m-4">
        <ul ref={root} {...mark("grid")} className="flex flex-col gap-2">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="rounded-md bg-surface-2 px-4 py-3 shadow-[inset_0_0_0_1px_var(--line)]">
              <span {...(n === 1 ? mark("name") : {})}>Product {n}</span>
            </li>
          ))}
        </ul>
      </div>
      <Controls>
        <span {...mark("motion")}>
          <button type="button" className="bench__step !w-auto px-3" onClick={play}>
            Replay the tween
          </button>
        </span>
      </Controls>
    </>
  );
}
