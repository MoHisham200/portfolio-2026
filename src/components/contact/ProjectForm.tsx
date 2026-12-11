"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { site } from "@/lib/site";
import { toast } from "@/lib/toast";

/*
 * No backend: a valid form hands the composed message to WhatsApp (wa.me) or to the
 * visitor's email app (mailto). The page says so before and after, and never claims
 * anything was sent. Swap `open` for a POST to an API route when one exists.
 */

const types = ["New store", "Redesign", "WordPress site", "Custom / vibe-coded app", "Portfolio site"];

const platforms: { label: string; brand?: BrandName }[] = [
  { label: "Salla", brand: "salla" },
  { label: "Zid", brand: "zid" },
  { label: "Shopify", brand: "shopify" },
  { label: "WordPress", brand: "wordpress" },
  { label: "EasyOrder", brand: "easyorder" },
  { label: "Rekaz", brand: "rekaz" },
  { label: "Custom code", brand: "claudecode" },
  { label: "Not sure yet" },
];

// TODO(Mohamed): these brackets and the currency are placeholders. Set your real ranges.
const budgets = ["Under $300", "$300 to $800", "$800 to $2,000", "Over $2,000", "Not sure yet"];

const timelines = ["As soon as possible", "Within a month", "In 1 to 3 months", "Flexible"];

type Values = {
  type: string;
  platform: string;
  budget: string;
  timeline: string;
  message: string;
  name: string;
  email: string;
};
type Key = keyof Values;
type Errors = Partial<Record<Key, string>>;
type Channel = "whatsapp" | "email";

const empty: Values = { type: "", platform: "", budget: "", timeline: "", message: "", name: "", email: "" };
/** Long links get cut off by some apps, so the message is capped. */
const MAX = 1000;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.type) e.type = "Pick the closest project type.";
  if (v.message.trim().length < 20)
    e.message = "A few more words, please: what you sell and what you need (20 characters at least).";
  if (v.name.trim().length < 2) e.name = "Add your name so I know who I'm replying to.";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))
    e.email = "This email looks incomplete, for example name@company.com. Or leave it empty.";
  return e;
}

function compose(v: Values) {
  const facts = [
    ["Project", v.type],
    ["Platform", v.platform],
    ["Budget", v.budget],
    ["Timeline", v.timeline],
  ].flatMap(([k, value]) => (value ? [`${k}: ${value}`] : []));
  return [
    "Hi Mohamed,",
    "",
    v.message.trim() || "[your message]",
    "",
    ...(facts.length ? [...facts, ""] : []),
    v.name.trim() || "[your name]",
    ...(v.email.trim() ? [v.email.trim()] : []),
  ].join("\n");
}

const href = (channel: Channel, v: Values) => {
  const body = encodeURIComponent(compose(v));
  return channel === "whatsapp"
    ? `${site.whatsapp}?text=${body}`
    : `mailto:${site.email}?subject=${encodeURIComponent(`New project: ${v.type}`)}&body=${body}`;
};

export default function ProjectForm() {
  const id = useId();
  const [values, setValues] = useState<Values>(empty);
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [done, setDone] = useState<Channel | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const wasDone = useRef(false);
  const errors = validate(values);
  const shown = (k: Key) => (touched[k] ? errors[k] : undefined);

  // The form and the confirmation replace each other: move focus with the change.
  useEffect(() => {
    if (done || wasDone.current) title.current?.focus();
    wasDone.current = done !== null;
  }, [done]);

  const set = (k: Key, value: string) => setValues((v) => ({ ...v, [k]: value }));
  const blur = (k: Key) => () => setTouched((t) => ({ ...t, [k]: true }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const channel: Channel = submitter?.value === "email" ? "email" : "whatsapp";
    setTouched({ type: true, message: true, name: true, email: true });
    const first = (["type", "message", "name", "email"] as const).find((k) => errors[k]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    if (channel === "whatsapp") window.open(href(channel, values), "_blank", "noopener,noreferrer");
    else window.location.assign(href(channel, values));
    setDone(channel);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(compose(values));
      toast("Message copied");
    } catch {
      toast("Copying is blocked: select the text and copy it");
    }
  };

  const error = (k: Key) =>
    shown(k) ? (
      <p id={`${id}-${k}-error`} className="text-sm text-danger">
        {shown(k)}
      </p>
    ) : null;

  const described = (k: Key) => ({
    "aria-invalid": shown(k) ? true : undefined,
    "aria-describedby": shown(k) ? `${id}-${k}-error` : undefined,
  });

  const chips = (
    k: "type" | "platform" | "budget" | "timeline",
    legend: string,
    options: { label: string; brand?: BrandName }[],
  ) => (
    <fieldset className="contact-set" data-invalid={shown(k) ? "" : undefined}>
      <legend>
        {legend}
        {k !== "type" && <span className="contact-optional">optional</span>}
      </legend>
      <div className="contact-chips">
        {options.map((o, i) => (
          <label key={o.label} className="contact-chip group">
            <input
              type="radio"
              name={k}
              id={i === 0 ? `${id}-${k}` : undefined}
              value={o.label}
              checked={values[k] === o.label}
              onChange={() => set(k, o.label)}
              className="sr-only"
              {...described(k)}
            />
            {o.brand && <BrandIcon name={o.brand} className="size-4" />}
            {o.label}
          </label>
        ))}
      </div>
      {error(k)}
    </fieldset>
  );

  const text = (k: "name" | "email", label: string, props: Record<string, string>) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-${k}`} className="flex items-baseline justify-between">
        {label}
        {k === "email" && <span className="contact-optional">optional</span>}
      </label>
      <input
        id={`${id}-${k}`}
        name={k}
        value={values[k]}
        onChange={(e) => set(k, e.target.value)}
        onBlur={blur(k)}
        className="field"
        {...props}
        {...described(k)}
      />
      {error(k)}
    </div>
  );

  const plain = (list: string[]) => list.map((label) => ({ label }));

  return (
    <section id="brief" aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line py-10 md:py-14">
      <Container>
        {done ? (
          <div className="contact-done">
            <h2 id={`${id}-title`} ref={title} tabIndex={-1} className="scroll-mt-28 text-3xl outline-none">
              {done === "whatsapp" ? "Your message is waiting in WhatsApp" : "Your message is waiting in your email app"}
            </h2>
            <p className="max-w-[56ch] text-lg text-muted">
              It has not reached me yet: press send there. This is exactly what was handed over.
            </p>
            <pre className="contact-output">{compose(values)}</pre>
            <div className="flex flex-wrap gap-3">
              <Button href={href(done, values)}>
                {done === "whatsapp" ? "Open WhatsApp again" : "Open the email again"}
              </Button>
              <Button variant="ghost" onClick={copy}>
                Copy the message
              </Button>
              <Button variant="ghost" onClick={() => setDone(null)}>
                Edit it
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setValues(empty);
                  setTouched({});
                  setDone(null);
                }}
              >
                Start a new one
              </Button>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} aria-labelledby={`${id}-title`} className="contact-form">
            <div className="contact-form__fields">
              <h2 id={`${id}-title`} ref={title} tabIndex={-1} className="scroll-mt-28 text-2xl outline-none">
                Your project
              </h2>
              {chips("type", "Project type", plain(types))}
              {chips("platform", "Platform", platforms)}
              {chips("budget", "Budget range", plain(budgets))}
              {chips("timeline", "Timeline", plain(timelines))}

              <div className="flex flex-col gap-2">
                <label htmlFor={`${id}-message`}>Message</label>
                <textarea
                  id={`${id}-message`}
                  name="message"
                  rows={5}
                  maxLength={MAX}
                  value={values.message}
                  onChange={(e) => set("message", e.target.value)}
                  onBlur={blur("message")}
                  placeholder="What do you sell, what do you need, and is there a date it should be live by?"
                  className="field"
                  {...described("message")}
                />
                {error("message")}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {text("name", "Name", { type: "text", autoComplete: "name" })}
                {text("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", spellCheck: "false" })}
              </div>
            </div>

            <div className="contact-form__preview">
              <div className="contact-preview">
                <h3 className="contact-preview__bar">message.txt</h3>
                <pre tabIndex={0} aria-label="Preview of your message" data-lenis-prevent className="contact-output">
                  {compose(values)}
                </pre>
              </div>
            </div>

            <div className="contact-form__actions">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit" name="channel" value="whatsapp" size="lg" arrow>
                  Open in WhatsApp
                </Button>
                <Button type="submit" name="channel" value="email" variant="ghost" size="lg">
                  Open in email
                </Button>
              </div>
              <p className="max-w-[52ch] text-sm text-muted">
                This site sends nothing by itself. The button opens your app with the message filled in, and you
                press send there.
              </p>
            </div>
          </form>
        )}
      </Container>
    </section>
  );
}
