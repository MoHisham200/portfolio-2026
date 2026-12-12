import { useRef, useState, type FormEvent } from "react";
import { Check } from "@/components/icons/ui";

/*
 * Four small working interfaces, each in its own made-up brand, shown in the Home
 * "What I can build for you" frame. They adapt to the frame with container queries
 * (styles/samples.css), so the phone view is the real phone layout. Prices and
 * names belong to the samples, not to clients.
 */

/* ---------- Store home: a coffee roaster on Salla ---------- */
const BEANS = [
  { id: "guji", name: "Ethiopia Guji", notes: "Peach, jasmine", price: 68, tone: "a" },
  { id: "huila", name: "Colombia Huila", notes: "Caramel, red apple", price: 62, tone: "b" },
  { id: "haraz", name: "Yemen Haraz", notes: "Dried fig, cocoa", price: 94, tone: "c" },
  { id: "cerrado", name: "Brazil Cerrado", notes: "Hazelnut, milk chocolate", price: 55, tone: "d" },
];

export function StoreSample() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [last, setLast] = useState("");
  const list = useRef<HTMLElement>(null);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const add = (id: string, name: string) => {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    setLast(name);
  };
  return (
    <div className="smp smp--store">
      <header className="smp-store__bar">
        <span className="smp-store__logo">bayt</span>
        <nav aria-label="Store" className="smp-store__nav">
          <span>Beans</span>
          <span>Gear</span>
          <span>Subscriptions</span>
        </nav>
        <span className="smp-store__cart" aria-live="polite">
          Cart <b>{count}</b>
        </span>
      </header>
      <section className="smp-store__hero">
        <div>
          <h3>Single-origin beans, roasted every Sunday</h3>
          <p>Delivered across Riyadh within two days of roasting.</p>
          <button
            type="button"
            className="smp-store__cta"
            onClick={() => {
              // Scroll the sample's own viewport, never the page.
              const el = list.current;
              const box = el?.closest<HTMLElement>("[data-sample-scroll]");
              if (el && box) box.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
            }}
          >
            Shop the beans
          </button>
        </div>
        <div className="smp-store__stack" aria-hidden="true">
          <span data-tone="c">Haraz</span>
          <span data-tone="a">Guji</span>
        </div>
      </section>
      <section ref={list} className="smp-store__list">
        <h4>This week&rsquo;s roast</h4>
        <ul>
          {BEANS.map((b) => (
            <li key={b.id}>
              <div className="smp-store__pack" data-tone={b.tone} aria-hidden="true">
                <span>{b.name.split(" ")[1]}</span>
              </div>
              <p className="smp-store__name">{b.name}</p>
              <p className="smp-store__notes">{b.notes}</p>
              <div className="smp-store__buy">
                <span>SAR {b.price}</span>
                <button type="button" onClick={() => add(b.id, b.name)}>
                  {cart[b.id] ? `Added ${cart[b.id]}` : "Add"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <p role="status" className="smp-store__toast" data-on={last ? "" : undefined}>
        {last && `${last} is in your cart`}
      </p>
    </div>
  );
}

/* ---------- Product page: a skincare serum on Shopify ---------- */
const SIZES = [
  { id: "30", label: "30 ml", price: 145 },
  { id: "50", label: "50 ml", price: 210 },
];
const VIEWS = ["front", "side", "box"] as const;

export function ProductSample() {
  const [size, setSize] = useState(SIZES[0]);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<(typeof VIEWS)[number]>("front");
  const [added, setAdded] = useState(false);
  const add = () => {
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };
  return (
    <div className="smp smp--product">
      <header className="smp-prod__bar">
        <span className="smp-prod__logo">LUMEN</span>
        <span>Bag ({added ? qty : 0})</span>
      </header>
      <div className="smp-prod__main">
        <div className="smp-prod__gallery">
          <div className="smp-prod__stage" data-view={view} aria-label={`Serum bottle, ${view} view`} role="img">
            <span className="smp-prod__bottle" />
          </div>
          <div className="smp-prod__thumbs" role="group" aria-label="Views">
            {VIEWS.map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} data-view={v}>
                <span className="sr-only">{v} view</span>
              </button>
            ))}
          </div>
        </div>
        <div className="smp-prod__info">
          <h3>Vitamin C brightening serum</h3>
          <p className="smp-prod__price">SAR {size.price * qty}</p>
          <fieldset>
            <legend>Size</legend>
            <div className="smp-prod__sizes">
              {SIZES.map((s) => (
                <label key={s.id}>
                  <input type="radio" name="lumen-size" checked={size.id === s.id} onChange={() => setSize(s)} />
                  <span>{s.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="smp-prod__row">
            <div className="smp-prod__qty" role="group" aria-label="Quantity">
              <button type="button" aria-label="One less" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                &minus;
              </button>
              <output aria-live="polite">{qty}</output>
              <button type="button" aria-label="One more" onClick={() => setQty((q) => Math.min(9, q + 1))}>
                +
              </button>
            </div>
            <button type="button" className="smp-prod__add" onClick={add}>
              {added ? (
                <>
                  <Check className="size-4" /> Added
                </>
              ) : (
                "Add to bag"
              )}
            </button>
          </div>
          <details className="smp-prod__more">
            <summary>How to use</summary>
            <p>Three drops on clean skin each morning, before moisturiser and sunscreen.</p>
          </details>
        </div>
      </div>
    </div>
  );
}

/* ---------- Landing page: a training studio on WordPress ---------- */
const DAYS: Record<string, [string, string][]> = {
  Mon: [
    ["06:30", "Strength 45"],
    ["12:30", "Mobility"],
    ["19:00", "Intervals 30"],
  ],
  Tue: [
    ["06:30", "Row and ride"],
    ["18:00", "Strength 45"],
  ],
  Wed: [
    ["07:00", "Mobility"],
    ["12:30", "Intervals 30"],
    ["20:00", "Stretch"],
  ],
};

export function LandingSample() {
  const [day, setDay] = useState("Mon");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "sent">("idle");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "sent" : "error");
  };
  return (
    <div className="smp smp--landing">
      <header className="smp-land__bar">
        <span className="smp-land__logo">pulse</span>
        <span>Book a class</span>
      </header>
      <section className="smp-land__hero">
        <h3>Train before the city wakes up</h3>
        <p>Small classes from 6:30, ten minutes from King Fahd Road.</p>
      </section>
      <section className="smp-land__grid">
        <div>
          <h4>This week</h4>
          <div className="smp-land__days" role="group" aria-label="Day">
            {Object.keys(DAYS).map((d) => (
              <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)}>
                {d}
              </button>
            ))}
          </div>
          <ul className="smp-land__list" aria-live="polite">
            {DAYS[day].map(([t, c]) => (
              <li key={t + c}>
                <time>{t}</time>
                {c}
              </li>
            ))}
          </ul>
        </div>
        <form className="smp-land__form" onSubmit={submit} noValidate>
          <label htmlFor="pulse-email">Get the full timetable</label>
          <div>
            <input
              id="pulse-email"
              type="email"
              autoComplete="off"
              spellCheck={false}
              placeholder="you@example.com"
              value={email}
              aria-invalid={state === "error"}
              aria-describedby="pulse-msg"
              onChange={(e) => {
                setEmail(e.target.value);
                setState("idle");
              }}
            />
            <button type="submit">Send it</button>
          </div>
          <p id="pulse-msg" role="status" data-state={state}>
            {state === "error" ? "That email looks incomplete." : state === "sent" ? "Looks right. This is a sample, so nothing was sent." : " "}
          </p>
        </form>
      </section>
    </div>
  );
}

/* ---------- Portfolio: an architect's site, hand-coded in React ---------- */
const TAGS = ["Residential", "Interiors", "Public"] as const;
const WORK: { name: string; tag: (typeof TAGS)[number]; year: number; tone: string }[] = [
  { name: "Courtyard house", tag: "Residential", year: 2025, tone: "a" },
  { name: "Reading room", tag: "Public", year: 2024, tone: "b" },
  { name: "Corniche flat", tag: "Interiors", year: 2025, tone: "c" },
  { name: "Two villas", tag: "Residential", year: 2023, tone: "d" },
  { name: "Clinic lobby", tag: "Interiors", year: 2024, tone: "b" },
  { name: "Market hall", tag: "Public", year: 2022, tone: "a" },
];

export function PortfolioSample() {
  const [tag, setTag] = useState<(typeof TAGS)[number] | "All">("All");
  const shown = tag === "All" ? WORK : WORK.filter((w) => w.tag === tag);
  return (
    <div className="smp smp--folio">
      <header className="smp-folio__bar">
        <span className="smp-folio__logo">Nour Adel</span>
        <span>Work, Studio, Contact</span>
      </header>
      <p className="smp-folio__lead">Houses and public rooms in Jeddah, drawn around shade and light.</p>
      <div className="smp-folio__chips" role="group" aria-label="Filter projects">
        {(["All", ...TAGS] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>
            {t}
          </button>
        ))}
      </div>
      <ul className="smp-folio__grid" aria-live="polite">
        {shown.map((w) => (
          <li key={w.name}>
            <div className="smp-folio__tile" data-tone={w.tone} aria-hidden="true">
              <span />
            </div>
            <p>
              {w.name}
              <span>{w.year}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
