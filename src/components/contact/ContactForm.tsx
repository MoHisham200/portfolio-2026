"use client";

import { useId, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { site } from "@/lib/site";

/*
 * No backend yet: a valid form hands the message to the visitor's own email app
 * (mailto) or to WhatsApp (wa.me) with everything filled in. Nothing claims the
 * message was sent; the status line says what should have opened and what to do
 * if it did not. Swap `deliver` for a POST to an API route when one exists.
 */

const projectTypes = [
  "Store on Salla, Zid, Shopify, EasyOrder or Rekaz",
  "WordPress or WooCommerce site",
  "Custom code or a vibe-coded build",
  "Portfolio website",
  "Fixes or improvements to an existing site",
  "Something else",
];

const sizes = [
  { value: "Small", hint: "a landing page" },
  { value: "Medium", hint: "a store or a website" },
  { value: "Large", hint: "a platform or a custom system" },
];

type Values = { name: string; email: string; type: string; size: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

const empty: Values = { name: "", email: "", type: "", size: "", message: "" };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Add your name so I know who I'm replying to.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))
    e.email = "This email looks incomplete. Check it, for example name@company.com.";
  if (!v.type) e.type = "Pick the closest project type.";
  if (!v.size) e.size = "Pick a size. A rough guess is fine.";
  if (v.message.trim().length < 20)
    e.message = "A few more words, please: what you sell or do, and what you need (20 characters at least).";
  return e;
}

function compose(v: Values) {
  return [
    `Hi Mohamed,`,
    ``,
    v.message.trim(),
    ``,
    `Project type: ${v.type}`,
    `Project size: ${v.size} (${sizes.find((s) => s.value === v.size)?.hint ?? ""})`,
    ``,
    `${v.name.trim()}`,
    `${v.email.trim()}`,
  ].join("\n");
}

export default function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<string>("");

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k: keyof Values) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(values));
  };

  const check = () => {
    const e = validate(values);
    setErrors(e);
    setTouched({ name: true, email: true, type: true, size: true, message: true });
    const first = (Object.keys(e) as (keyof Values)[])[0];
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      setStatus("");
      return false;
    }
    return true;
  };

  const deliver = (channel: "email" | "whatsapp") => {
    const body = compose(values);
    if (channel === "email") {
      const subject = `New ${values.size.toLowerCase()} project: ${values.type}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus(
        `Your email app should open with the message ready to send. Nothing opened? Write to ${site.email} directly.`,
      );
    } else {
      window.open(`${site.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
      setStatus("WhatsApp should open in a new tab with your message ready. Press send there to reach me.");
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (check()) deliver("email");
  };

  const field = (k: keyof Values) => ({
    id: `${id}-${k}`,
    name: k,
    value: values[k],
    onChange: set(k),
    onBlur: blur(k),
    "aria-invalid": touched[k] && errors[k] ? true : undefined,
    "aria-describedby": touched[k] && errors[k] ? `${id}-${k}-error` : undefined,
    className: "field",
  });

  const errorText = (k: keyof Values) =>
    touched[k] && errors[k] ? (
      <p id={`${id}-${k}-error`} className="text-sm text-danger">
        {errors[k]}
      </p>
    ) : null;

  const label = (k: keyof Values, children: string, optional = false) => (
    <label htmlFor={`${id}-${k}`} className="flex items-baseline justify-between text-sm text-text">
      {children}
      {optional && <span className="font-mono text-xs text-subtle">optional</span>}
    </label>
  );

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby={`${id}-title`} className="flex flex-col gap-6">
      <h2 id={`${id}-title`} className="text-3xl">
        Start with a few lines.
      </h2>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {label("name", "Name")}
          <input {...field("name")} type="text" autoComplete="name" placeholder="Your name" />
          {errorText("name")}
        </div>
        <div className="flex flex-col gap-2">
          {label("email", "Email")}
          <input {...field("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" />
          {errorText("email")}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {label("type", "Project type")}
          <select {...field("type")}>
            <option value="" disabled>
              Choose one
            </option>
            {projectTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errorText("type")}
        </div>
        <div className="flex flex-col gap-2">
          {label("size", "Project size")}
          <select {...field("size")}>
            <option value="" disabled>
              Choose a size
            </option>
            {sizes.map((z) => (
              <option key={z.value} value={z.value}>
                {z.value}: {z.hint}
              </option>
            ))}
          </select>
          {errorText("size")}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {label("message", "Message")}
        <textarea
          {...field("message")}
          rows={6}
          placeholder="What do you sell or do, what do you need, and is there a date it should be live by?"
        />
        {errorText("message")}
      </div>

      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" arrow>
          Send by email
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={() => {
            if (check()) deliver("whatsapp");
          }}
        >
          Send on WhatsApp
        </Button>
      </div>
      <p aria-live="polite" className="min-h-[1.5em] text-sm text-muted">
        {status}
      </p>
    </form>
  );
}
