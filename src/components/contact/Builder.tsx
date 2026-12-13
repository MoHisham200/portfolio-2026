import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { ArrowLeft, Check } from "@/components/icons/ui";
import { getProject, showcase } from "@/lib/work";
import { site } from "@/lib/site";
import { PLATFORMS, TIMELINES, TYPES, briefLines, briefText, problems, type Brief } from "@/lib/brief";
import { SEARCH_EVENT } from "@/components/transition/TransitionProvider";

type Need = { type: string; note: string; shots: { src: string; name: string }[]; empty?: string };

const proj = (slug: string) => {
  const p = getProject(slug);
  return p ? [{ src: p.thumbs.desktop, name: p.name }] : [];
};

const needs: Need[] = [
  {
    type: "New store",
    note: "Salla, Zid or Shopify, ready to sell",
    shots: [...proj("mujaddid"), ...proj("lamabed"), ...proj("rainbowtoy-store")],
  },
  { type: "Redesign", note: "A store or site that needs a new look", shots: [...proj("coffeeoriginsa"), ...proj("talapearll")] },
  {
    type: "WordPress site",
    note: "A company site your team can edit",
    shots: [...proj("alansaf"), ...proj("smoucars"), ...proj("dar-view")],
  },
  {
    type: "Custom or vibe-coded app",
    note: "Built in code, with Claude Code",
    shots: [],
    empty: "Examples on request. This site is one.",
  },
  {
    type: "Portfolio site",
    note: "A site of your own, with a link to send",
    shots: showcase.map((s) => ({ src: s.thumbs.desktop, name: s.name })),
  },
];

const MARKS: Record<string, BrandName | undefined> = {
  Salla: "salla",
  Zid: "zid",
  Shopify: "shopify",
  WordPress: "wordpress",
  EasyOrder: "easyorder",
  Rekaz: "rekaz",
  "Custom code": "claudecode",
};

const STEPS = ["What you need", "Platform", "Details"] as const;
const STEP_FIELDS: (keyof Brief)[][] = [["type"], ["platform"], ["message", "name", "contact", "timeline"]];

const empty: Brief = { type: "", platform: "", timeline: "", message: "", name: "", contact: "" };

type Status = { state: "idle" | "sending" | "sent" | "error"; error?: string };

/** One line of the preview: key in one colour, value in another, gaps muted. */
function Line({ text }: { text: string }) {
  const m = /^(Project|Platform|Timeline):(\s+)(.*)$/.exec(text);
  if (m) {
    return (
      <>
        <span className="tk-attr">{m[1]}:</span>
        {m[2]}
        <span className={m[3] === "…" || m[3] === "Not set" ? "tk-comment" : "tk-string"}>{m[3]}</span>
      </>
    );
  }
  return text === "…" ? <span className="tk-comment">…</span> : <>{text || " "}</>;
}

/**
 * The project form as a builder: three steps (what you need, the platform, the
 * details), a progress bar you can step back through, and a live brief beside it
 * that writes itself in an editor as you answer. Sending posts to /api/contact,
 * which emails it to me. Errors sit under their fields; a failed send offers
 * WhatsApp with the same brief.
 */
/** Wall-clock time, read only in event handlers (the anti-bot timer). */
const clock = () => Date.now();

export default function Builder() {
  const id = useId();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Brief>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof Brief, boolean>>>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [fresh, setFresh] = useState<number[]>([]);
  const started = useRef(0);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const prevLines = useRef<string[]>(briefLines(empty));
  const moved = useRef(false);

  // ?type=New store&platform=Salla (the site assistant's "Start a project"): pick
  // them and open the first step still unanswered. Read after hydration (the page
  // is prerendered), and again when the assistant changes the query on this page.
  useEffect(() => {
    const apply = () => {
      const q = new URLSearchParams(window.location.search);
      const type = q.get("type") ?? "";
      const platform = q.get("platform") ?? "";
      if (!(TYPES as readonly string[]).includes(type)) return;
      const known = (PLATFORMS as readonly string[]).includes(platform);
      setValues((x) => ({ ...x, type, ...(known ? { platform } : {}) }));
      setStatus({ state: "idle" });
      setStep(known ? 2 : 1);
    };
    const t = window.setTimeout(apply, 0);
    window.addEventListener(SEARCH_EVENT, apply);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(SEARCH_EVENT, apply);
    };
  }, []);

  const errors = problems(values);
  const shown = (k: keyof Brief) => (touched[k] ? errors[k] : undefined);
  const lines = briefLines(values);

  // Light the lines that just changed in the preview.
  useEffect(() => {
    const before = prevLines.current;
    const changed = lines.flatMap((l, i) => (l !== before[i] ? [i] : []));
    prevLines.current = lines;
    if (!changed.length) return;
    setFresh(changed);
    const t = window.setTimeout(() => setFresh([]), 900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.join("\n")]);

  // Focus follows the step (not on first render).
  useEffect(() => {
    if (moved.current) stepTitle.current?.focus();
  }, [step]);
  useEffect(() => {
    if (status.state === "sent" || status.state === "error") resultTitle.current?.focus();
  }, [status.state]);

  const set = (k: keyof Brief, v: string) => {
    if (!started.current) started.current = clock();
    setValues((x) => ({ ...x, [k]: v }));
  };
  const blur = (k: keyof Brief) => () => setTouched((t) => ({ ...t, [k]: true }));

  const go = (n: number) => {
    moved.current = true;
    setStep(n);
  };

  /** Validate the current step; on a problem, show it and focus the field. */
  const check = (s: number) => {
    const bad = STEP_FIELDS[s].filter((k) => errors[k]);
    if (!bad.length) return true;
    setTouched((t) => ({ ...t, ...Object.fromEntries(STEP_FIELDS[s].map((k) => [k, true])) }));
    const el = document.getElementById(`${id}-${bad[0]}`);
    el?.focus();
    return false;
  };

  const send = async () => {
    setStatus({ state: "sending" });
    const form = document.getElementById(`${id}-form`) as HTMLFormElement | null;
    const website = (form?.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, website, startedAt: started.current || clock() - 60000 }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) setStatus({ state: "sent" });
      else setStatus({ state: "error", error: data.error ?? "The message did not go through." });
    } catch {
      setStatus({ state: "error", error: "No connection to the server." });
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (status.state === "sending") return;
    if (!check(step)) return;
    if (step < 2) go(step + 1);
    else send();
  };

  const reset = () => {
    setValues(empty);
    setTouched({});
    setStatus({ state: "idle" });
    started.current = 0;
    go(0);
  };

  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Hi Mohamed,\n\n${briefText(values)}`)}`;
  const done = status.state === "sent" || status.state === "error";

  const field = (k: keyof Brief, label: string, control: ReactNode, hint?: string) => (
    <div className="bfield" data-invalid={shown(k) ? "" : undefined}>
      <label htmlFor={`${id}-${k}`} className="bfield__label">
        {label}
      </label>
      {control}
      {hint && !shown(k) && (
        <p id={`${id}-${k}-hint`} className="bfield__hint">
          {hint}
        </p>
      )}
      <p id={`${id}-${k}-error`} className="bfield__error" aria-live="polite">
        {shown(k) ?? ""}
      </p>
    </div>
  );
  const describedBy = (k: keyof Brief, hint?: boolean) =>
    [`${id}-${k}-error`, hint && !shown(k) ? `${id}-${k}-hint` : ""].filter(Boolean).join(" ");

  return (
    <section id="start" aria-labelledby="builder-title" className="start">
      <div className="start__bg" aria-hidden="true">
        <div className="start__sky">
          <span className="start__word">START</span>
          <i className="start__blob start__blob--a" />
          <i className="start__blob start__blob--b" />
        </div>
      </div>

      <Container className="start__fg">
        <h2 id="builder-title" className="start__title">
          Start a project
        </h2>
        <p className="start__lead">Three short steps. No prices, no budget questions: just what you need.</p>

        <div className="start__grid">
          <div className="start__main">
            {done ? (
              <div className="bresult" data-state={status.state}>
                <h3 ref={resultTitle} tabIndex={-1} className="bresult__title">
                  {status.state === "sent" ? (
                    <>
                      <Check className="size-6" /> Sent. I&apos;ll reply within 24 hours.
                    </>
                  ) : (
                    "That didn't go through."
                  )}
                </h3>
                {status.state === "sent" ? (
                  <>
                    <p className="text-muted">
                      Your brief is in my inbox. I&apos;ll answer on {values.contact.trim()}. The brief on the right is
                      exactly what arrived.
                    </p>
                    <Button type="button" variant="ghost" onClick={reset}>
                      Start another
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-muted">{status.error} Nothing is lost: send the same brief on WhatsApp.</p>
                    <div className="flex flex-wrap gap-3">
                      <Button href={wa} size="lg">
                        <span className="flex items-center gap-2.5">
                          <BrandIcon name="whatsapp" />
                          Send it on WhatsApp
                        </span>
                      </Button>
                      <Button type="button" variant="ghost" size="lg" onClick={send}>
                        Try again
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <form id={`${id}-form`} noValidate onSubmit={onSubmit} className="bform">
                <ol className="bsteps" aria-label="Progress">
                  {STEPS.map((s, i) => (
                    <li key={s} data-state={i < step ? "done" : i === step ? "on" : "next"}>
                      <button
                        type="button"
                        className="bsteps__btn"
                        disabled={i > step}
                        aria-current={i === step ? "step" : undefined}
                        onClick={() => go(i)}
                      >
                        <span className="bsteps__bar" />
                        <span className="bsteps__label">
                          {i + 1}. {s}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>

                {/* A field people never see; bots fill it. */}
                <div className="bform__trap" aria-hidden="true">
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <h3 ref={stepTitle} tabIndex={-1} className="bform__q">
                  {step === 0 && "What do you need?"}
                  {step === 1 && "Which platform?"}
                  {step === 2 && "The details"}
                </h3>

                {step === 0 && (
                  <fieldset className="bfield" aria-describedby={`${id}-type-error`}>
                    <legend className="sr-only">What do you need?</legend>
                    <div className="needs">
                      {needs.map((n, i) => (
                        <label key={n.type} className="need">
                          <input
                            type="radio"
                            name="type"
                            id={i === 0 ? `${id}-type` : undefined}
                            value={n.type}
                            checked={values.type === n.type}
                            onChange={() => set("type", n.type)}
                            className="need__input"
                          />
                          <span className="need__glass">
                            <span className="need__head">
                              <span className="need__name">{n.type}</span>
                              <span className="need__tick" aria-hidden="true">
                                <Check className="size-3.5" />
                              </span>
                            </span>
                            <span className="need__note">{n.note}</span>
                            {n.shots.length ? (
                              <span className="need__shots" aria-hidden="true">
                                {n.shots.slice(0, 3).map((s) => (
                                  <span key={s.src} className="need__shot">
                                    <Img src={s.src} alt="" fill sizes="120px" className="object-cover object-top" />
                                  </span>
                                ))}
                              </span>
                            ) : (
                              <span className="need__empty">{n.empty}</span>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                    <p id={`${id}-type-error`} className="bfield__error" aria-live="polite">
                      {shown("type") ?? ""}
                    </p>
                  </fieldset>
                )}

                {step === 1 && (
                  <fieldset className="bfield" aria-describedby={`${id}-platform-error`}>
                    <legend className="sr-only">Which platform?</legend>
                    <div className="plats">
                      {PLATFORMS.map((p, i) => (
                        <label key={p} className="plat">
                          <input
                            type="radio"
                            name="platform"
                            id={i === 0 ? `${id}-platform` : undefined}
                            value={p}
                            checked={values.platform === p}
                            onChange={() => set("platform", p)}
                            className="need__input"
                          />
                          <span className="plat__key group">
                            {MARKS[p] ? (
                              <BrandIcon name={MARKS[p]!} className="size-6" />
                            ) : (
                              <span className="plat__q" aria-hidden="true">
                                ?
                              </span>
                            )}
                            {p}
                          </span>
                        </label>
                      ))}
                    </div>
                    <p id={`${id}-platform-error`} className="bfield__error" aria-live="polite">
                      {shown("platform") ?? ""}
                    </p>
                  </fieldset>
                )}

                {step === 2 && (
                  <div className="bdetails">
                    <fieldset className="bfield">
                      <legend className="bfield__label">When (optional)</legend>
                      <div className="chips">
                        {TIMELINES.map((t, i) => (
                          <label key={t} className="chip">
                            <input
                              type="radio"
                              name="timeline"
                              id={i === 0 ? `${id}-timeline` : undefined}
                              value={t}
                              checked={values.timeline === t}
                              onChange={() => set("timeline", t)}
                              className="need__input"
                            />
                            <span className="chip__key">{t}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    {field(
                      "message",
                      "About the project",
                      <textarea
                        id={`${id}-message`}
                        name="message"
                        rows={5}
                        maxLength={3000}
                        value={values.message}
                        onChange={(e) => set("message", e.target.value)}
                        onBlur={blur("message")}
                        aria-invalid={!!shown("message")}
                        aria-describedby={describedBy("message", true)}
                        className="field"
                        placeholder="What you sell, who buys it, and what the site should do…"
                      />,
                      "A few lines are enough.",
                    )}
                    <div className="bdetails__pair">
                      {field(
                        "name",
                        "Your name",
                        <input
                          id={`${id}-name`}
                          name="name"
                          autoComplete="name"
                          value={values.name}
                          onChange={(e) => set("name", e.target.value)}
                          onBlur={blur("name")}
                          aria-invalid={!!shown("name")}
                          aria-describedby={describedBy("name")}
                          className="field"
                        />,
                      )}
                      {field(
                        "contact",
                        "Email or WhatsApp",
                        <input
                          id={`${id}-contact`}
                          name="contact"
                          autoComplete="email"
                          inputMode="email"
                          spellCheck={false}
                          value={values.contact}
                          onChange={(e) => set("contact", e.target.value)}
                          onBlur={blur("contact")}
                          aria-invalid={!!shown("contact")}
                          aria-describedby={describedBy("contact", true)}
                          className="field"
                          placeholder="name@company.com or +966…"
                        />,
                        "Where I should reply.",
                      )}
                    </div>
                  </div>
                )}

                <div className="bform__nav">
                  {step > 0 ? (
                    <Button type="button" variant="ghost" onClick={() => go(step - 1)}>
                      <span className="flex items-center gap-2">
                        <ArrowLeft className="size-4" />
                        Back
                      </span>
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button type="submit" size="lg" arrow disabled={status.state === "sending"}>
                    {step < 2 ? "Next" : status.state === "sending" ? "Sending…" : "Send the brief"}
                  </Button>
                </div>
              </form>
            )}
          </div>

          <aside className="brief" aria-label="Your brief, as it will arrive">
            <div className="brief__bar">
              <span className="brief__file">brief.txt</span>
              <span className="brief__state">
                {status.state === "sent" ? "Sent" : status.state === "sending" ? "Sending" : "Writes itself as you answer"}
              </span>
            </div>
            <pre className="brief__code">
              {lines.map((l, i) => (
                <span key={i} className="brief__line" data-fresh={fresh.includes(i) || undefined}>
                  <span className="brief__n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <Line text={l} />
                  </span>
                </span>
              ))}
            </pre>
          </aside>
        </div>
      </Container>
    </section>
  );
}
