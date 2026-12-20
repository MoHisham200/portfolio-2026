import { useEffect, useRef } from "react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { totals } from "@/lib/stats";
import { onMotion, prefersReducedMotion, refreshAll, FINE_POINTER_QUERY } from "@/lib/motion";
import { onFrame } from "@/lib/ticker";
import atlas from "@/generated/mosaic.json";

type Tile = {
  /** Home, in the figure. */
  tx: number;
  ty: number;
  /** Where it drifts from. */
  sx: number;
  sy: number;
  delay: number;
  pic: number;
  /** The scroll position at which it turns lime; above 1 it never does. */
  litAt: number;
};

/** The share of the scroll each tile takes to arrive. */
const FLIGHT = 0.42;
/** How far a pointer reaches, in px. */
const REACH = 80;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** A small seeded generator: the same figure assembles the same way every time. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * "2,000+", built out of tiny screenshots of real projects (one sprite sheet,
 * scripts/mosaic-atlas.mts, one canvas). The section holds on screen while the
 * scroll gathers the scattered tiles into the figure; the picture is a pure
 * function of the scroll position, so it is the same going down, coming back or
 * landing halfway. Tiles are grey, a few turn lime, and a fine pointer lights the
 * ones under it. Reduced motion: assembled and still. Without scripts the figure
 * is set in type.
 */
export default function Mosaic() {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const typeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const section = root.current;
    if (!canvas || !ctx || !section) return;

    const still = prefersReducedMotion();
    const img = new Image();
    img.decoding = "async";
    img.src = atlas.src;

    let tiles: Tile[] = [];
    // The sprite sheet shrunk once to the size a tile is drawn at, so a frame
    // copies pixels instead of rescaling a thousand pictures.
    const sheet = document.createElement("canvas");
    let sw = 0;
    let sh = 0;
    let dpr = 1;
    let cw = 0;
    let ch = 0;
    let w = 0;
    let h = 0;
    const state = { p: still ? 1 : 0 };
    let pointer: { x: number; y: number } | null = null;
    let dirty = false;
    let alive = true;

    const layout = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // The figure's shape, drawn once in the display face, then sampled per cell.
      ch = Math.max(4, Math.round(w / 118));
      cw = Math.round(ch * 1.6);
      const mask = document.createElement("canvas");
      mask.width = w;
      mask.height = h;
      const m = mask.getContext("2d", { willReadFrequently: true })!;
      const family = getComputedStyle(typeRef.current ?? section).fontFamily;
      m.font = `800 ${h}px ${family}`;
      const size = Math.min(h * 0.95, (h * w * 0.98) / m.measureText(totals.sitesLabel).width);
      m.font = `800 ${size}px ${family}`;
      m.textAlign = "center";
      m.textBaseline = "middle";
      m.fillText(totals.sitesLabel, w / 2, h / 2 + size * 0.04);
      const data = m.getImageData(0, 0, w, h).data;

      sw = Math.max(1, Math.round((cw - 1) * dpr));
      sh = Math.max(1, Math.round((ch - 1) * dpr));
      sheet.width = atlas.cols * sw;
      sheet.height = atlas.rows * 2 * sh;
      sheet.getContext("2d")!.drawImage(img, 0, 0, sheet.width, sheet.height);

      const cols = Math.floor(w / cw);
      const rows = Math.floor(h / ch);
      const ox = (w - cols * cw) / 2;
      const oy = (h - rows * ch) / 2;
      const random = seeded(2000);
      tiles = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = Math.floor(ox + c * cw + cw / 2);
          const py = Math.floor(oy + r * ch + ch / 2);
          if (data[(py * w + px) * 4 + 3] < 128) continue;
          const tx = ox + c * cw;
          const ty = oy + r * ch;
          tiles.push({
            tx,
            ty,
            sx: random() * (w - cw),
            sy: random() * (h - ch),
            delay: (c / cols) * (1 - FLIGHT) * 0.7 + random() * (1 - FLIGHT) * 0.3,
            pic: Math.floor(random() * atlas.count),
            litAt: random() < 0.09 ? 0.45 + random() * 0.5 : 2,
          });
        }
      }
      dirty = true;
    };

    const stamp = (pic: number, lit: boolean, x: number, y: number, gw: number, gh: number) => {
      const col = pic % atlas.cols;
      const row = Math.floor(pic / atlas.cols) + (lit ? atlas.rows : 0);
      ctx.drawImage(sheet, col * sw, row * sh, sw, sh, x, y, gw, gh);
    };

    const draw = () => {
      if (!img.complete || !img.naturalWidth || !w) return;
      ctx.clearRect(0, 0, w, h);
      const gw = cw - 1;
      const gh = ch - 1;
      // The scroll's last stretch is a rest: the figure stands finished.
      const p = clamp(state.p / 0.85);
      for (const t of tiles) {
        const k = clamp((p - t.delay) / FLIGHT);
        const e = ease(k);
        let x = t.sx + (t.tx - t.sx) * e;
        let y = t.sy + (t.ty - t.sy) * e;
        let near = 0;
        if (pointer) near = Math.max(0, 1 - Math.hypot(x + gw / 2 - pointer.x, y + gh / 2 - pointer.y) / REACH);
        const s = 1 + 1.2 * near * k;
        x -= (gw * (s - 1)) / 2;
        y -= (gh * (s - 1)) / 2;
        ctx.globalAlpha = 0.14 + 0.86 * e;
        stamp(t.pic, near > 0.25 || state.p >= t.litAt, x, y, gw * s, gh * s);
      }
      ctx.globalAlpha = 1;
    };
    // Only while the section is on screen; `dirty` waits for the next visible frame.
    const stopFrame = onFrame(() => {
      if (!dirty) return;
      dirty = false;
      draw();
    }, section);

    Promise.all([img.decode().catch(() => undefined), document.fonts.ready.catch(() => undefined)]).then(() => {
      if (!alive) return;
      layout();
      section.dataset.ready = "";
      // Without the motion runtime (reduced motion) there is no loop to wait for.
      if (still) draw();
      // The section's own height is final now: measure every scroll position again.
      else refreshAll();
    });

    // Resizes are debounced and only act on a real change of size.
    let resizeTimer = 0;
    let lastW = 0;
    let lastH = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!section.dataset.ready || (canvas.clientWidth === lastW && canvas.clientHeight === lastH)) return;
        lastW = canvas.clientWidth;
        lastH = canvas.clientHeight;
        layout();
        if (still) draw();
      }, 120);
    });
    ro.observe(canvas);

    let kill = () => {};
    const cancel = still
      ? () => {}
      : onMotion(({ gsap }) => {
          // The picture is a function of the scroll position: wherever the page lands
          // (back button, anchor, reload), the figure is at that point at once, and
          // only moving afterwards is eased.
          const hold: { tween?: ReturnType<typeof gsap.to> } = {};
          const tween = gsap.to(state, {
            p: 1,
            ease: "none",
            onUpdate: () => {
              dirty = true;
            },
            scrollTrigger: {
              trigger: section,
              start: "top 55%",
              end: "bottom bottom",
              scrub: true,
              onRefresh: (self) => {
                hold.tween?.progress(self.progress);
                dirty = true;
              },
            },
          });
          hold.tween = tween;
          tween.progress(tween.scrollTrigger?.progress ?? 0);
          dirty = true;
          kill = () => {
            tween.scrollTrigger?.kill();
            tween.kill();
          };
        });

    const move = (e: PointerEvent) => {
      pointer = { x: e.offsetX, y: e.offsetY };
      dirty = true;
      if (still) draw();
    };
    const leave = () => {
      pointer = null;
      dirty = true;
      if (still) draw();
    };
    if (window.matchMedia(FINE_POINTER_QUERY).matches) {
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
    }

    return () => {
      alive = false;
      stopFrame();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      cancel();
      kill();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section ref={root} aria-labelledby="mosaic-title" className="mosaic">
      <div className="mosaic__pin">
        <Container>
          <div className="mosaic__stage">
            <span ref={typeRef} className="mosaic__type" aria-hidden="true">
              {totals.sitesLabel}
            </span>
            <canvas ref={canvasRef} className="mosaic__canvas" aria-hidden="true" />
          </div>
          <div className="mosaic__foot">
            <h2 id="mosaic-title" className="mosaic__title">
              <span className="sr-only">{totals.sitesLabel} </span>
              Websites and stores delivered. Every tile is a screenshot of a real one.
            </h2>
            <Button href="/work" variant="ghost" arrow>
              See the work
            </Button>
          </div>
        </Container>
      </div>
    </section>
  );
}
