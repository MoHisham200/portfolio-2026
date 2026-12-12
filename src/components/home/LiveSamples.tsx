import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import Container from "@/components/ui/Container";
import CycleToggle from "@/components/ui/CycleToggle";
import { Code, Desktop, Phone } from "@/components/icons/ui";
import { getMotion, prefersReducedMotion } from "@/lib/motion";
import { useCycle } from "@/lib/use-cycle";
import { sampleCode, type SampleId } from "@/lib/sample-code";
import { LandingSample, PortfolioSample, ProductSample, StoreSample } from "./samples/Samples";

const SAMPLES: { id: SampleId; label: string; who: string; host: string; Ui: () => ReactNode }[] = [
  { id: "store", label: "Online store", who: "Bayt, a coffee roaster", host: "bayt.example", Ui: StoreSample },
  { id: "product", label: "Product page", who: "Lumen, a skincare brand", host: "lumen.example/serum", Ui: ProductSample },
  { id: "landing", label: "Landing page", who: "Pulse, a training studio", host: "pulse.example", Ui: LandingSample },
  { id: "portfolio", label: "Portfolio", who: "Nour Adel, an architect", host: "nouradel.example", Ui: PortfolioSample },
];

const INTERVAL = 9; // seconds per sample while idle
const DESIGN = { desktop: 1120, phone: 390 };
type Device = keyof typeof DESIGN;

/** Renders its child at a fixed design width, scaled to fit, scrolling inside. */
function Viewport({ design, children }: { design: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / design));
    ro.observe(el);
    return () => ro.disconnect();
  }, [design]);
  return (
    <div ref={box} className="sview">
      <div
        className="sview__scroll no-scrollbar"
        data-sample-scroll
        data-lenis-prevent
        tabIndex={-1}
        style={{ width: design, height: scale ? `${100 / scale}%` : "100%", transform: `scale(${scale || 1})`, visibility: scale ? undefined : "hidden" }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * "What I can build for you": a device frame that runs four small, working sites,
 * each in its own made-up brand. Desktop and phone show the real layout for each
 * width; "View code" turns the frame over to the platform code behind it. Idle, it
 * moves to the next sample; anything in the section holds it, a switch stops it.
 */
export default function LiveSamples() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cycle = useCycle(root, SAMPLES.length);
  const [device, setDevice] = useState<Device>("desktop");
  const [flipped, setFlipped] = useState(false);
  const current = SAMPLES[cycle.index];
  const code = sampleCode[current.id];

  // Device change: the frame sinks, changes shape out of sight, and rises.
  const switchDevice = (next: Device) => {
    if (next === device) return;
    const m = getMotion();
    const el = frame.current;
    if (!m || !el || prefersReducedMotion()) return setDevice(next);
    m.gsap
      .timeline()
      .to(el, { opacity: 0, scale: 0.96, duration: 0.18, ease: "power2.in" })
      .add(() => setDevice(next))
      .to(el, { opacity: 1, scale: 1, duration: 0.45, ease: "mh-out", clearProps: "transform,opacity" }, "+=0.02");
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const to = (cycle.index + step + SAMPLES.length) % SAMPLES.length;
    cycle.select(to);
    tabs.current[to]?.focus();
  };

  return (
    <section ref={root} aria-labelledby="samples-title" className="samples py-(--section-y)" {...cycle.holdProps}>
      <Container>
        <div className="samples__head">
          <div>
            <h2 id="samples-title" className="max-w-[16ch] text-4xl">
              What I can build for you
            </h2>
            <p className="mt-4 max-w-[46ch] text-muted">
              Four small sites, built for this page and working. Click around, switch to phone, turn it over for the
              code.
            </p>
          </div>
          {cycle.auto && <CycleToggle paused={cycle.paused} onToggle={() => cycle.setPaused(!cycle.paused)} what="sample tour" />}
        </div>

        <div className="samples__body">
          <div role="tablist" aria-label="Samples" aria-orientation="vertical" className="samples__tabs" onKeyDown={onKey}>
            {SAMPLES.map((s, i) => {
              const on = i === cycle.index;
              return (
                <button
                  key={s.id}
                  ref={(node) => {
                    tabs.current[i] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`stab-${s.id}`}
                  aria-selected={on}
                  aria-controls="spanel"
                  tabIndex={on ? 0 : -1}
                  className="stab"
                  onClick={() => cycle.select(i)}
                >
                  <span className="stab__label">{s.label}</span>
                  <span className="stab__who">{s.who}</span>
                  <span className="stab__lang">{sampleCode[s.id].label}</span>
                  {on && cycle.auto && (
                    <span
                      aria-hidden="true"
                      className="stab__timer"
                      style={{ "--cycle": `${INTERVAL}s`, animationPlayState: cycle.running ? "running" : "paused" } as CSSProperties}
                      onAnimationEnd={cycle.next}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div id="spanel" role="tabpanel" aria-labelledby={`stab-${current.id}`} className="samples__stage">
            <div className="samples__tools">
              <div role="group" aria-label="Screen size" className="seg">
                <button type="button" aria-pressed={device === "desktop"} onClick={() => switchDevice("desktop")}>
                  <Desktop className="size-4" />
                  Desktop
                </button>
                <button type="button" aria-pressed={device === "phone"} onClick={() => switchDevice("phone")}>
                  <Phone className="size-4" />
                  Phone
                </button>
              </div>
              <button type="button" className="seg seg--single" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
                <Code className="size-4" />
                {flipped ? "View the site" : "View code"}
              </button>
            </div>

            <div className="sframe" data-device={device} data-flipped={flipped ? "" : undefined}>
              <div ref={frame} className="sframe__box">
                <div className="sframe__card">
                  <div className="sframe__front" inert={flipped}>
                    {device === "desktop" ? (
                      <div className="sframe__browser">
                        <div className="sframe__bar">
                          <span className="sframe__url" translate="no">
                            {current.host}
                          </span>
                        </div>
                        <Viewport design={DESIGN.desktop}>
                          <current.Ui key={current.id} />
                        </Viewport>
                      </div>
                    ) : (
                      <div className="sframe__phone">
                        <Viewport design={DESIGN.phone}>
                          <current.Ui key={current.id} />
                        </Viewport>
                      </div>
                    )}
                  </div>
                  <div className="sframe__back" inert={!flipped} aria-label={`${code.file}, the code behind the ${current.label.toLowerCase()}`}>
                    <div className="sframe__codebar">
                      <span translate="no">{code.file}</span>
                      <span className="text-subtle">{code.label}</span>
                    </div>
                    <pre className="sframe__code no-scrollbar" data-lenis-prevent translate="no">
                      <code>
                        {code.lines.map((line, i) => (
                          <span key={i} className="sframe__line">
                            <span aria-hidden="true" className="sframe__no">
                              {i + 1}
                            </span>
                            {line.tokens.map(([kind, text], j) => (
                              <span key={j} className={`tk-${kind}`}>
                                {text}
                              </span>
                            ))}
                            {"\n"}
                          </span>
                        ))}
                      </code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
