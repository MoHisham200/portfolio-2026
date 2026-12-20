import { useRef } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import { useMotion } from "@/lib/motion";
import { getProject } from "@/lib/work";

const STEPS: { name: string; line: string }[] = [
  { name: "Brief", line: "You tell me what you sell and who buys it. I write the scope and the timeline." },
  { name: "Design", line: "Colours, type and pictures go onto the pages that carry the money." },
  { name: "Build", line: "Your real products, a working cart, clean code on your platform." },
  { name: "QA", line: "Payments, shipping, Arabic and speed, checked on a real phone." },
  { name: "Launch", line: "The store goes live and the first order comes in." },
  { name: "Support", line: "I stay on after launch, so a problem has someone to go to." },
];

const CHECKS = ["Payments", "Shipping", "Arabic layout", "Speed"];
const CODE = ["{% for product in featured %}", "cart.add(item, 1)", "dir=\"rtl\" lang=\"ar\""];

/** The store the picture turns into: a real one. */
const demo = getProject("lamabed")!;

/** The brief, as a sketch: these strokes draw themselves. */
function Wireframe() {
  const tiles = [8, 46, 84, 122];
  return (
    <svg viewBox="0 0 160 100" className="proc__wire" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M8 9h20M56 9h12M74 9h12M92 9h12M140 9h12M0 16h160" />
      <path pathLength={1} d="M8 22h144v36H8zM8 22l144 36M152 22L8 58" />
      {tiles.map((x) => (
        <path key={x} pathLength={1} d={`M${x} 65h30v22H${x}zM${x} 91h22M${x} 95h12`} />
      ))}
    </svg>
  );
}

/** The design: blocks, type and colour chips filling the sketch. */
function Mock() {
  return (
    <div className="proc__mock" aria-hidden="true">
      <span className="proc__m proc__m--logo" />
      <span className="proc__m proc__m--nav" />
      <span className="proc__m proc__m--cta" />
      <span className="proc__m proc__m--hero">
        <b>Aa</b>
        <i />
        <i />
        <i />
      </span>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="proc__m proc__m--tile" />
      ))}
    </div>
  );
}

/**
 * How a project runs, shown as one store being built while the section holds on
 * screen: a sketch draws (brief), fills with colour and type (design), becomes
 * the real store with a cart and code going by (build), turns into a phone that
 * gets ticked off (QA), goes live with an order (launch) and gets a change made
 * (support). One scrubbed timeline, so it runs the same in both directions.
 * Reduced motion or no script: the steps as a list beside the finished store.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let at = 0;
        const items = root.current!.querySelectorAll<HTMLElement>(".proc__step");
        const setStep = (now: number) =>
          items.forEach((li, i) => {
            li.toggleAttribute("data-on", i === now);
            li.toggleAttribute("data-done", i < now);
          });
        setStep(0);
        const rail = root.current!.querySelector<HTMLElement>(".proc__fill")!;
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
          onUpdate() {
            const now = Math.min(STEPS.length - 1, Math.floor(this.time()));
            rail.style.transform = `scaleY(${Math.min(1, this.time() / (STEPS.length - 0.5)).toFixed(3)})`;
            if (now !== at) setStep((at = now));
          },
        });

        // 0: Brief. The sketch draws on the way in, so the section never opens on a blank screen.
        gsap.fromTo(
          ".proc__wire path",
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "top top", scrub: true },
          },
        );
        // 1: Design. Blocks land on the sketch.
        tl.fromTo(".proc__m", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.07 }, 1);
        tl.to(".proc__wire", { autoAlpha: 0, duration: 0.3 }, 1.5);
        // 2: Build. The real store wipes in, the cart fills, code goes by.
        tl.fromTo(".proc__real", { yPercent: -100, y: 0 }, { yPercent: 0, y: 0, duration: 0.55, ease: "power1.inOut" }, 2);
        tl.fromTo(".proc__real-in", { yPercent: 100, y: 0 }, { yPercent: 0, y: 0, duration: 0.55, ease: "power1.inOut" }, 2);
        tl.fromTo(".proc__cart", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.2 }, 2.55);
        tl.fromTo(".proc__code", { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 0.2, stagger: 0.14 }, 2.25);
        tl.to(".proc__code, .proc__cart", { autoAlpha: 0, duration: 0.15 }, 2.9);
        // 3: QA. The screen turns into a phone, then the ticks.
        tl.fromTo(".proc__desk", { rotationY: 0, autoAlpha: 1 }, { rotationY: -90, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 3);
        tl.fromTo(".proc__phone", { rotationY: 90, autoAlpha: 0 }, { rotationY: 0, autoAlpha: 1, duration: 0.3 }, 3.3);
        tl.fromTo(".proc__check", { autoAlpha: 0, x: 16 }, { autoAlpha: 1, x: 0, duration: 0.18, stagger: 0.1 }, 3.5);
        // 4: Launch.
        tl.to(".proc__check", { autoAlpha: 0, duration: 0.15 }, 4);
        tl.fromTo(".proc__live", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.25 }, 4.15);
        tl.fromTo(".proc__order", { autoAlpha: 0, yPercent: -120 }, { autoAlpha: 1, yPercent: 0, duration: 0.35 }, 4.4);
        // 5: Support.
        tl.to(".proc__order", { autoAlpha: 0, yPercent: -60, duration: 0.2 }, 5);
        tl.fromTo(".proc__chat", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.25 }, 5.15);
        tl.set({}, {}, STEPS.length);
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} id="process" aria-labelledby="proc-title" className="proc">
      <div className="proc__pin">
        <Container className="proc__grid">
          <div className="proc__side">
            <h2 id="proc-title" className="proc__title">
              Watch a store get built
            </h2>
            <div className="proc__rail">
              <span className="proc__track" aria-hidden="true">
                <span className="proc__fill" />
              </span>
              <ol className="proc__steps">
              {STEPS.map((s, i) => (
                <li key={s.name} className="proc__step" data-on={i === 0 ? "" : undefined}>
                  <span className="proc__name">{s.name}</span>
                  <span className="proc__line">{s.line}</span>
                </li>
              ))}
              </ol>
            </div>
          </div>

          <figure className="proc__figure">
            <div className="proc__stage">
              <div className="proc__desk">
                <div className="proc__bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="proc__screen">
                  <Wireframe />
                  <Mock />
                  <div className="proc__real">
                    <div className="proc__real-in">
                      <Img src={demo.images.desktop} alt={`${demo.name}, the finished store on a computer`} fill sizes="(min-width: 1024px) 46rem, 92vw" className="object-cover object-top" />
                    </div>
                  </div>
                  <span className="proc__cart" aria-hidden="true">
                    1 item in the cart
                  </span>
                  <ul className="proc__codes" aria-hidden="true">
                    {CODE.map((c) => (
                      <li key={c} className="proc__code" translate="no">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="proc__phone">
                <div className="proc__screen">
                  <Img src={demo.images.mobile} alt={`${demo.name} on a phone`} fill sizes="16rem" className="object-cover object-top" />
                  <p className="proc__order">
                    <b>New order</b>
                    <span>The first one is in</span>
                  </p>
                </div>
                <span className="proc__live">Live</span>
              </div>
              <ul className="proc__checks" aria-label="Checked before launch">
                {CHECKS.map((c) => (
                  <li key={c} className="proc__check">
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3 8.5l3.200 3L13 5" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
              <div className="proc__chats" aria-hidden="true">
                <p className="proc__chat">Can we add an offer banner?</p>
                <p className="proc__chat proc__chat--me">Done. It is on your store now.</p>
              </div>
            </div>
            <figcaption className="proc__caption">
              Shown with {demo.name}, a real store on Salla.
            </figcaption>
          </figure>
        </Container>
      </div>
    </section>
  );
}
