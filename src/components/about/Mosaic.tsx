import { useEffect, useRef } from "react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { totals } from "@/lib/stats";
import { onMotion, prefersReducedMotion, FINE_POINTER_QUERY } from "@/lib/motion";
import atlas from "@/generated/mosaic.json";

type Tile = { tx: number; ty: number; sx: number; sy: number; delay: number; pic: number };

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * "2,000+", built out of tiny screenshots of real projects (one sprite sheet,
 * scripts/mosaic-atlas.mts). The tiles fly in from around the section and settle
 * into the figure as it scrolls into view, left to right. A fine pointer lifts
 * the tiles under it. Reduced motion: the figure is simply assembled. Without
 * scripts the figure is set in type.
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

    const img = new Image();
    img.decoding = "async";
    img.src = atlas.src;

    let tiles: Tile[] = [];
    let cw = 0;
    let ch = 0;
    let w = 0;
    let h = 0;
    let progress = prefersReducedMotion() ? 1 : 0;
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    let alive = true;

    const layout = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // The figure's shape, drawn once in the display face, then sampled per cell.
      ch = Math.max(5, Math.round(w / 120));
      cw = Math.round(ch * 1.6);
      const mask = document.createElement("canvas");
      mask.width = w;
      mask.height = h;
      const m = mask.getContext("2d")!;
      const family = getComputedStyle(typeRef.current ?? section).fontFamily;
      let size = h;
      m.font = `800 ${size}px ${family}`;
      const fit = (w * 0.98) / m.measureText(totals.sitesLabel).width;
      size = Math.min(size * 0.95, size * fit);
      m.font = `800 ${size}px ${family}`;
      m.textAlign = "center";
      m.textBaseline = "middle";
      m.fillText(totals.sitesLabel, w / 2, h / 2 + size * 0.04);
      const data = m.getImageData(0, 0, w, h).data;

      const cols = Math.floor(w / cw);
      const rows = Math.floor(h / ch);
      const ox = (w - cols * cw) / 2;
      const oy = (h - rows * ch) / 2;
      tiles = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = Math.floor(ox + c * cw + cw / 2);
          const py = Math.floor(oy + r * ch + ch / 2);
          if (data[(py * w + px) * 4 + 3] < 128) continue;
          const a = Math.random() * Math.PI * 2;
          const d = (0.35 + Math.random() * 0.5) * w;
          tiles.push({
            tx: ox + c * cw,
            ty: oy + r * ch,
            sx: ox + c * cw + Math.cos(a) * d,
            sy: oy + r * ch + Math.sin(a) * d * 0.5,
            delay: (c / cols) * 0.4 + Math.random() * 0.15,
            pic: Math.floor(Math.random() * atlas.count),
          });
        }
      }
    };

    const draw = () => {
      raf = 0;
      if (!img.complete || !img.naturalWidth || !w) return;
      ctx.clearRect(0, 0, w, h);
      const gw = cw - 1;
      const gh = ch - 1;
      for (const t of tiles) {
        const k = Math.min(1, Math.max(0, (progress - t.delay) / 0.45));
        if (k <= 0) continue;
        const e = ease(k);
        let x = t.sx + (t.tx - t.sx) * e;
        let y = t.sy + (t.ty - t.sy) * e;
        let s = 1;
        if (pointer && k >= 1) {
          const dx = x + gw / 2 - pointer.x;
          const dy = y + gh / 2 - pointer.y;
          s = 1 + 1.4 * Math.max(0, 1 - Math.hypot(dx, dy) / 70);
          x -= (gw * (s - 1)) / 2;
          y -= (gh * (s - 1)) / 2;
        }
        ctx.globalAlpha = k;
        const col = t.pic % atlas.cols;
        const row = Math.floor(t.pic / atlas.cols);
        ctx.drawImage(img, col * atlas.tileW, row * atlas.tileH, atlas.tileW, atlas.tileH, x, y, gw * s, gh * s);
      }
      ctx.globalAlpha = 1;
    };
    const request = () => {
      if (!raf && alive) raf = requestAnimationFrame(draw);
    };

    const ready = () => {
      if (!alive) return;
      layout();
      section.dataset.ready = "";
      request();
    };
    Promise.all([
      img.decode().catch(() => undefined),
      document.fonts.ready.catch(() => undefined),
    ]).then(ready);

    const ro = new ResizeObserver(() => {
      if (!section.dataset.ready) return;
      layout();
      request();
    });
    ro.observe(canvas);

    // The scroll drives the assembly once the motion runtime is there.
    let kill = () => {};
    const cancel = prefersReducedMotion()
      ? () => {}
      : onMotion(({ ScrollTrigger }) => {
          const st = ScrollTrigger.create({
            trigger: canvas,
            start: "top 95%",
            end: "center 50%",
            scrub: 0.6,
            onUpdate: (self) => {
              progress = self.progress;
              request();
            },
          });
          progress = st.progress;
          request();
          kill = () => st.kill();
        });

    const fine = window.matchMedia(FINE_POINTER_QUERY).matches;
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      request();
    };
    const leave = () => {
      pointer = null;
      request();
    };
    if (fine) {
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      cancel();
      kill();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section ref={root} aria-labelledby="mosaic-title" className="mosaic">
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
    </section>
  );
}
