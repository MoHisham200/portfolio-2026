import { useEffect, useRef, type CSSProperties } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import BrandIcon from "@/components/icons/BrandIcon";
import { External } from "@/components/icons/ui";
import { brandTint, hostOf, platformLabel, projects, platformId } from "@/lib/work";
import { prefersReducedMotion } from "@/lib/motion";
import { useNear } from "@/lib/use-near";
import type { BrandName } from "@/components/icons/BrandIcon";
import type { Project } from "@/types/project";

const MARK: Record<string, BrandName> = {
  salla: "salla",
  zid: "zid",
  shopify: "shopify",
  wordpress: "wordpress",
  easyorder: "easyorder",
  rekaz: "rekaz",
  custom: "claudecode",
};

/** Mixed platforms: take one project from each platform in turn. */
function interleave(list: Project[], max: number): Project[] {
  const byPlatform = new Map<string, Project[]>();
  for (const p of list) byPlatform.set(p.platform, [...(byPlatform.get(p.platform) ?? []), p]);
  const queues = [...byPlatform.values()];
  const out: Project[] = [];
  while (out.length < max && queues.some((q) => q.length)) {
    for (const q of queues) if (q.length && out.length < max) out.push(q.shift()!);
  }
  return out;
}

const picks = interleave(projects, 14);

/** Drift speed in px per second, to the left. */
const DRIFT = 28;

/**
 * Real stores, drifting by on an endless loop. Drag (or swipe) to throw it; it
 * keeps the velocity and settles back to the drift. Hover slows it to a crawl;
 * a card lifts and takes its brand's colour on its edge. Keyboard focus brings
 * the focused card into view. Reduced motion: no drift, drag still works.
 */
export default function WorkLoop() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const near = useNear(root, 300);

  useEffect(() => {
    const view = root.current?.querySelector<HTMLElement>(".loop__view");
    const el = track.current;
    if (!view || !el) return;

    const reduced = prefersReducedMotion();
    let x = 0;
    let v = 0; // px/s from a throw, decays to 0
    let hover = 0; // 0..1, eased toward the target
    let hoverTarget = 0;
    let half = el.scrollWidth / 2;
    let visible = false;
    let raf = 0;
    let last = performance.now();
    let drag: { id: number; x0: number; xs: number; lastX: number; lastT: number; moved: boolean } | null = null;

    const wrap = (n: number) => (half > 0 ? ((n % half) + half) % half : 0);
    const paint = () => {
      el.style.transform = `translate3d(${-wrap(x)}px,0,0)`;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      hover += (hoverTarget - hover) * Math.min(1, dt * 6);
      if (!drag) {
        const base = reduced ? 0 : DRIFT * (1 - hover * 0.85);
        x += (base + v) * dt;
        v *= Math.pow(0.04, dt); // a throw fades out in about a second
      }
      paint();
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(view);
    const ro = new ResizeObserver(() => {
      half = el.scrollWidth / 2;
      paint();
    });
    ro.observe(el);

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, xs: x, lastX: e.clientX, lastT: e.timeStamp, moved: false };
      v = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        view.setPointerCapture(e.pointerId);
        view.dataset.dragging = "";
      }
      if (!drag.moved) return;
      const dtm = Math.max(1, e.timeStamp - drag.lastT);
      v = (-(e.clientX - drag.lastX) / dtm) * 1000;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
      x = drag.xs - dx;
      start();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.timeStamp - drag.lastT > 80) v = 0; // held still before letting go: no throw
      v = Math.max(-2400, Math.min(2400, v));
      const moved = drag.moved;
      drag = null;
      delete view.dataset.dragging;
      // A drag is not a click on the card under the pointer.
      if (moved) view.addEventListener("click", (c) => c.preventDefault(), { capture: true, once: true });
    };
    const enter = () => (hoverTarget = 1);
    const leave = () => (hoverTarget = 0);
    const focus = (e: FocusEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(".loop__card");
      if (!card) return;
      view.scrollLeft = 0; // focus must not scroll the clipped view
      x = card.offsetLeft - view.clientWidth / 2 + card.offsetWidth / 2;
      v = 0;
      hoverTarget = 1;
      paint();
    };

    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    view.addEventListener("pointerenter", enter);
    view.addEventListener("pointerleave", leave);
    view.addEventListener("focusin", focus);
    view.addEventListener("focusout", leave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", up);
      view.removeEventListener("pointerenter", enter);
      view.removeEventListener("pointerleave", leave);
      view.removeEventListener("focusin", focus);
      view.removeEventListener("focusout", leave);
    };
  }, []);

  // Two identical runs: the track moves one run's width and wraps.
  const runs = [0, 1];

  return (
    <section ref={root} aria-labelledby="loop-title" className="loop">
      <Container className="loop__head">
        <h2 id="loop-title" className="text-4xl">
          Some of the stores
        </h2>
        <p className="max-w-[34ch] text-muted">Drag it. Each one opens the live site.</p>
      </Container>

      <div className="loop__view">
        <ul ref={track} className="loop__track">
          {runs.map((run) =>
            picks.map((p) => {
              const tint = brandTint(p);
              const mark = MARK[platformId(p)] ?? "wordpress";
              return (
                <li
                  key={`${run}-${p.slug}`}
                  className="loop__item"
                  aria-hidden={run === 1 || undefined}
                  style={{ "--edge": tint.accent } as CSSProperties}
                >
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={run === 1 ? -1 : undefined}
                    className="loop__card"
                    draggable={false}
                  >
                    <span className="loop__shot">
                      {near && (
                        <Img
                          src={p.thumbs.desktop}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 360px, 260px"
                          className="object-cover object-top"
                          draggable={false}
                        />
                      )}
                    </span>
                    <span className="loop__meta">
                      <span className="loop__badge">
                        <BrandIcon name={mark} className="size-4" />
                        {platformLabel(p)}
                      </span>
                      <span className="loop__open">
                        Open
                        <External className="size-3.5" />
                      </span>
                    </span>
                    <span className="loop__name">
                      {p.name}
                      <span className="sr-only">, {hostOf(p.url)}, opens in a new tab</span>
                    </span>
                  </a>
                </li>
              );
            }),
          )}
        </ul>
      </div>
    </section>
  );
}
