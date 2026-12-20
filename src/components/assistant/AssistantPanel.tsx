import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import BrandIcon from "@/components/icons/BrandIcon";
import { ArrowRight, Close } from "@/components/icons/ui";
import { usePageTransition } from "@/components/transition/TransitionProvider";
import { forward, isArabic, isNode, match, nodes, ui, type Chip, type Lang, type NodeId, type Text } from "@/data/assistant";
import { greeting } from "@/data/assistant-says";
import { arabic } from "@/lib/arabic-font";
import { EMAIL, PHONE, MIN_NOTE } from "@/lib/brief";
import { lockScroll } from "@/lib/lenis";
import { prefersReducedMotion } from "@/lib/motion";
import { site } from "@/lib/site";
import { toast } from "@/lib/toast";
import { store } from "@/lib/storage";
import MiniMohamed from "./MiniMohamed";
import Wave from "./Wave";

type Msg = { id: number; from: "bot"; text: Text } | { id: number; from: "you"; text: Text | string };
type Form = { name: string; contact: string; message: string };
type FormState = "closed" | "open" | "sending";

const LANG = "mh:assistant-lang";
const SMALL = "(max-width: 39.99rem)";
const emptyForm: Form = { name: "", contact: "", message: "" };
/** Wall-clock time, read only in event handlers (the anti-bot timer). */
const clock = () => Date.now();

type Props = {
  id: string;
  open: boolean;
  talking: boolean;
  onClose: (refocus?: boolean) => void;
  onTalking: (on: boolean) => void;
};

/**
 * The chat: replies type out line by line (the avatar talks meanwhile), chips
 * walk the tree in src/data/assistant.ts, and a typed question is matched to the
 * closest answer. EN / عربي switches every line, the history included (Arabic
 * reads right to left). A dialog: focus stays inside, Escape closes, and each
 * reply is announced whole (the typing is hidden from screen readers).
 */
export default function AssistantPanel({ id, open, talking, onClose, onTalking }: Props) {
  const uid = useId();
  const { navigate } = usePageTransition();
  const [lang, setLangState] = useState<Lang>(() => (store.get(LANG) === "en" ? "en" : "ar"));
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState<{ id: number; shown: number } | null>(null);
  const [node, setNode] = useState<NodeId>("start");
  const [ready, setReady] = useState(false);
  /** The dots before a reply. */
  const [thinking, setThinking] = useState(false);
  /** Which wording of each answer was used last. */
  const said = useRef<Partial<Record<NodeId, number>>>({});
  const [draft, setDraft] = useState("");
  /** The last thing the visitor typed: it goes with them to the form and to WhatsApp. */
  const [asked, setAsked] = useState("");
  const [formState, setFormState] = useState<FormState>("closed");
  const [form, setForm] = useState<Form>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof Form, boolean>>>({});

  const root = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const queue = useRef<Text[]>([]);
  const timer = useRef(0);
  const langRef = useRef(lang);
  const keyboard = useRef(false);
  const started = useRef(0);
  const begun = useRef(false);

  const L = (x: Text) => x[lang];

  const setLang = (l: Lang) => {
    langRef.current = l;
    setLangState(l);
    store.set(LANG, l);
    window.dispatchEvent(new Event("mh:lang"));
  };

  /* ---------------------------------------------------------- typing out */

  const typeNext = useCallback(() => {
    const next = () => {
      const line = queue.current.shift();
      if (!line) {
        setTyping(null);
        setReady(true);
        onTalking(false);
        return;
      }
      const mid = ++seq.current;
      setMsgs((m) => [...m, { id: mid, from: "bot", text: line }]);
      const len = line[langRef.current].length;
      if (prefersReducedMotion()) {
        setTyping(null);
        timer.current = window.setTimeout(next, 80);
        return;
      }
      // About a second for a long line, never slower than a quick reader.
      const step = Math.max(1, Math.ceil(len / 55));
      let shown = 0;
      const tick = () => {
        shown += step;
        if (shown >= len) {
          setTyping(null);
          timer.current = window.setTimeout(next, 240);
        } else {
          setTyping({ id: mid, shown });
          timer.current = window.setTimeout(tick, 18);
        }
      };
      setTyping({ id: mid, shown: 0 });
      timer.current = window.setTimeout(tick, 18);
    };
    next();
  }, [onTalking]);

  /** Show every line still queued at once (a new question interrupts the typing). */
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const rest = queue.current.splice(0);
    setTyping(null);
    setThinking(false);
    if (rest.length)
      setMsgs((m) => [
        ...m,
        ...rest.map((text) => ({
          id: ++seq.current,
          from: "bot" as const,
          text,
        })),
      ]);
  }, []);

  /** Say some lines, then offer the chips of `chipsOf`. */
  const say = useCallback(
    (lines: Text[], chipsOf: NodeId) => {
      flush();
      queue.current = [...lines];
      setNode(chipsOf);
      setReady(false);
      onTalking(false);
      const still = prefersReducedMotion();
      // Longer answers "take longer to write": 0.4s to 1.2s.
      const length = lines.reduce((n, l) => n + l[langRef.current].length, 0);
      setThinking(!still);
      timer.current = window.setTimeout(
        () => {
          setThinking(false);
          onTalking(true);
          typeNext();
        },
        still ? 0 : Math.min(1200, Math.max(400, 300 + length * 6)),
      );
    },
    [flush, onTalking, typeNext],
  );

  const goTo = useCallback(
    (n: NodeId) => {
      const ways = [nodes[n].say, ...(nodes[n].alt ?? [])];
      const last = said.current[n] ?? -1;
      let i = Math.floor(Math.random() * ways.length);
      if (i === last) i = (i + 1) % ways.length;
      said.current[n] = i;
      say(ways[i], n);
    },
    [say],
  );

  /** The opening: a greeting for the hour, then what he is. */
  const opening = useCallback(() => {
    const hi = greeting();
    say([{ en: `${hi.en}!`, ar: `${hi.ar} يا باشا!` }, ...nodes.start.say], "start");
  }, [say]);

  const you = (text: Text | string) => setMsgs((m) => [...m, { id: ++seq.current, from: "you", text }]);

  // The first open starts the conversation.
  useEffect(() => {
    if (!open || begun.current) return;
    // Marked inside the timer: a StrictMode re-run clears the first one.
    const t = window.setTimeout(() => {
      begun.current = true;
      opening();
    }, 0);
    return () => window.clearTimeout(t);
  }, [open, opening]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Keep the newest line in view.
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing, thinking, ready, formState, lang]);

  // Keyboard users land on the first answer chip when it appears.
  useEffect(() => {
    if (!ready || !keyboard.current) return;
    keyboard.current = false;
    root.current?.querySelector<HTMLElement>(".mm-chip")?.focus({ preventScroll: true });
  }, [ready]);

  /* -------------------------------------------------- opening and closing */

  useEffect(() => {
    if (!open) return;
    root.current?.focus({ preventScroll: true });
    const small = window.matchMedia(SMALL).matches;
    if (small) lockScroll(true);
    return () => {
      if (small) lockScroll(false);
    };
  }, [open]);

  // Escape also works when focus fell back to the page (a click outside the
  // controls), as long as it is not inside another dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const at = document.activeElement;
      if (at && at !== document.body && !root.current?.contains(at)) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const items = [
      ...(root.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled])',
      ) ?? []),
    ].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === root.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  /* ------------------------------------------------------------- actions */

  const pick = (c: Chip, e: MouseEvent) => {
    keyboard.current = e.detail === 0;
    const a = c.action;
    if (a.type === "whatsapp") return; // a real link: the browser opens it
    if (a.type === "email") {
      void navigator.clipboard
        .writeText(site.email)
        .then(() => toast(`${L(ui.copied)}: ${site.email}`))
        .catch(() => {
          window.location.href = `mailto:${site.email}`;
        });
      return;
    }
    you(c.label);
    if (a.type === "node") {
      // The chip is about to unmount: keep focus inside the dialog (Escape, Tab).
      log.current?.focus({ preventScroll: true });
      if (isNode(a.id)) goTo(a.id);
    } else if (a.type === "go") {
      onClose(false);
      navigate(a.href);
    } else if (a.type === "message") {
      setForm((f) => (f.message ? f : { ...f, message: asked }));
      flush();
      setReady(false);
      onTalking(false);
      setFormState("open");
      started.current = clock();
      window.setTimeout(() => document.getElementById(`${uid}-name`)?.focus(), 30);
    }
  };

  const ask = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (isArabic(text) && langRef.current === "en") setLang("ar");
    setDraft("");
    setAsked(text);
    you(text);
    const found = match(text);
    goTo(found);
    // No scripted answer: offer to forward it, already filled in.
    if (found === "unknown") {
      setForm((f) => ({ ...f, message: text }));
      setFormErrors({});
      setFormState("open");
      started.current = clock();
    } else setFormState("closed");
  };

  const formProblems = (f: Form) => ({
    name: f.name.trim().length < 2,
    contact: !EMAIL.test(f.contact.trim()) && !PHONE.test(f.contact.trim()),
    message: f.message.trim().length < MIN_NOTE,
  });

  const sendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const bad = formProblems(form);
    setFormErrors(bad);
    const first = (Object.keys(bad) as (keyof Form)[]).find((k) => bad[k]);
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const website = (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    setFormState("sending");
    let ok: boolean;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "message",
          type: "",
          platform: "",
          timeline: "",
          ...form,
          website,
          startedAt: started.current || clock() - 60000,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
      ok = res.ok && !!data.ok;
    } catch {
      ok = false;
    }
    setFormState("closed");
    setAsked(form.message.trim());
    if (ok) {
      // Name and contact are kept for the next question.
      setForm((f) => ({ ...f, message: "" }));
      setFormErrors({});
      say([ui.form.sent], "thanks");
    } else say([ui.form.failed], "contact");
  };

  const restart = () => {
    flush();
    setMsgs([]);
    setAsked("");
    setForm(emptyForm);
    setFormState("closed");
    opening();
  };

  /* -------------------------------------------------------------- render */

  // A typed question can always be forwarded, whatever answer it got.
  const own = nodes[node].chips;
  const chips = asked && !own.some((c) => c.action.type === "message") ? [...own, forward] : own;
  const waLink = (...lines: string[]) =>
    `${site.whatsapp}?text=${encodeURIComponent([L(ui.whatsappText), ...lines].filter(Boolean).join("\n"))}`;
  const wa = waLink(asked);
  const field = (
    k: keyof Form,
    label: Text,
    control: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode,
    hint?: Text,
  ) => (
    <div className="mm-field">
      <label htmlFor={`${uid}-${k}`}>{L(label)}</label>
      {control({
        id: `${uid}-${k}`,
        ...(formErrors[k]
          ? {
              "aria-invalid": true as const,
              "aria-describedby": `${uid}-${k}-err`,
            }
          : {}),
      })}
      {formErrors[k] ? (
        <p id={`${uid}-${k}-err`} className="mm-field__error">
          {L(ui.form.errors[k])}
        </p>
      ) : (
        hint && <p className="mm-field__hint">{L(hint)}</p>
      )}
    </div>
  );
  const bind = (k: keyof Form) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });

  return (
    <div
      ref={root}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${uid}-title`}
      tabIndex={-1}
      inert={!open}
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`mm-panel ${lang === "ar" ? arabic.className : ""}`}
      data-open={open ? "" : undefined}
      data-avatar-host
      onKeyDown={onKeyDown}
    >
      <header className="mm-head">
        <span className="mm-head__face">
          <MiniMohamed head />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${uid}-title`} className="mm-head__name">
            {L(ui.name)}
          </h2>
          <p className="mm-head__note">
            <Wave on={talking} />
            {L(ui.note)}
          </p>
        </div>
        <div className="mm-lang" role="group" aria-label="Language / اللغة">
          <button type="button" aria-pressed={lang === "en"} lang="en" onClick={() => setLang("en")}>
            EN
          </button>
          <button type="button" aria-pressed={lang === "ar"} lang="ar" className="font-ar" onClick={() => setLang("ar")}>
            عربي
          </button>
        </div>
        <button type="button" className="mm-icon" aria-label={L(ui.close)} onClick={() => onClose()}>
          <Close className="size-4" />
        </button>
      </header>

      <div ref={log} className="mm-log" tabIndex={-1} data-lenis-prevent>
        <div role="log" aria-live="polite" aria-relevant="additions" aria-label={L(ui.log)} className="mm-thread">
          {msgs.map((m) => {
            const text = typeof m.text === "string" ? m.text : L(m.text);
            if (m.from === "you")
              return (
                <p key={m.id} className="mm-msg mm-msg--you" dir="auto">
                  <span className="sr-only">{L(ui.you)}: </span>
                  {text}
                </p>
              );
            const live = typing?.id === m.id;
            return (
              <p key={m.id} className="mm-msg mm-msg--bot">
                <span aria-hidden="true">
                  {live ? text.slice(0, typing.shown) : text}
                  {live && <span className="mm-caret" />}
                </span>
                <span className="sr-only">{text}</span>
              </p>
            );
          })}
          {thinking && (
            <p className="mm-msg mm-msg--bot mm-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </p>
          )}
        </div>

        {ready && formState === "closed" && (
          <ul className="mm-chips" aria-label={lang === "ar" ? "اختيارات" : "Suggestions"}>
            {chips.map((c, i) => {
              const inner = (
                <>
                  {c.mark && <BrandIcon name={c.mark} className="size-3.5 shrink-0" />}
                  <span>{L(c.label)}</span>
                </>
              );
              return (
                <li key={`${node}-${i}`} style={{ "--i": i } as CSSProperties}>
                  {c.action.type === "whatsapp" ? (
                    <a className="mm-chip" href={wa} target="_blank" rel="noreferrer" data-cursor="link">
                      {inner}
                    </a>
                  ) : (
                    <button type="button" className="mm-chip" onClick={(e) => pick(c, e)} data-cursor="link">
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {formState !== "closed" && (
          <form className="mm-form" noValidate onSubmit={sendMessage} aria-labelledby={`${uid}-form-title`}>
            <p id={`${uid}-form-title`} className="mm-form__title">
              {L(ui.form.title)}
            </p>
            <div className="mm-trap" aria-hidden="true">
              <input name="website" tabIndex={-1} autoComplete="off" />
            </div>
            {field("name", ui.form.name, (p) => (
              <input {...p} {...bind("name")} autoComplete="name" />
            ))}
            {field(
              "contact",
              ui.form.contact,
              (p) => (
                <input {...p} {...bind("contact")} autoComplete="email" inputMode="email" dir="ltr" spellCheck={false} />
              ),
              ui.form.contactHint,
            )}
            {field("message", ui.form.message, (p) => (
              <textarea {...p} {...bind("message")} rows={3} />
            ))}
            <div className="mm-form__actions">
              <button type="submit" className="mm-send-btn" disabled={formState === "sending"}>
                {L(formState === "sending" ? ui.form.sending : ui.form.submit)}
              </button>
              <a
                className="mm-chip"
                href={waLink(form.message.trim(), form.name.trim())}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
              >
                <BrandIcon name="whatsapp" className="size-3.5 shrink-0" />
                {L(ui.form.whatsapp)}
              </a>
              <button
                type="button"
                className="mm-chip"
                onClick={() => {
                  setFormState("closed");
                  setReady(true);
                }}
              >
                {L(ui.form.cancel)}
              </button>
            </div>
          </form>
        )}
      </div>

      <form className="mm-input" onSubmit={ask}>
        <button type="button" className="mm-restart" onClick={restart}>
          {L(ui.restart)}
        </button>
        <label htmlFor={`${uid}-ask`} className="sr-only">
          {L(ui.placeholder)}
        </label>
        <input
          id={`${uid}-ask`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={L(ui.placeholder)}
          autoComplete="off"
          enterKeyHint="send"
          dir="auto"
          maxLength={300}
        />
        <button type="submit" className="mm-icon mm-icon--send" aria-label={L(ui.send)} disabled={!draft.trim()}>
          <ArrowRight className="size-4 rtl:-scale-x-100" />
        </button>
      </form>
    </div>
  );
}
