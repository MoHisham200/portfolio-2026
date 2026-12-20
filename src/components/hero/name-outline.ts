/**
 * HISHAM's outline is the glyphs dilated by one unit minus the glyphs (BigName's
 * filter). Run live, that filter repeats over the whole word on every change inside
 * the SVG, so it is computed here once, at the screen's own pixels (max 2x), and
 * shown as a plain <image>. The filtered text stays for the prerender and no-script.
 */
export function rasteriseOutline(svg: SVGSVGElement) {
  let url = "";
  let alive = true;
  let timer = 0;
  let drawn = "";

  const paint = () => {
    const text = svg.querySelector<SVGTextElement>(".t2-outline");
    const image = svg.querySelector<SVGImageElement>(".t2-img");
    const flood = svg.querySelector<SVGElement>(".flood");
    const box = svg.getBoundingClientRect();
    const view = svg.viewBox.baseVal;
    if (!alive || !text || !image || !flood || !box.width || !view.width) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const k = (box.width / view.width) * dpr; // device pixels per SVG unit
    const key = `${k}/${view.width}`;
    if (key === drawn) return;

    const b = text.getBBox();
    const pad = 4;
    // The canvas starts on a whole device pixel of the screen, so nothing is resampled.
    const snap = (edge: number, at: number, from: number) => from + (Math.floor(edge * dpr + (at - from) * k) - edge * dpr) / k;
    const x0 = snap(box.left, b.x - pad, view.x);
    const y0 = snap(box.top, b.y - pad, view.y);
    const canvas = document.createElement("canvas");
    const w = (canvas.width = Math.ceil((b.width + pad * 2) * k) + 1);
    const h = (canvas.height = Math.ceil((b.height + pad * 2) * k) + 1);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    ctx.font = `700 ${parseFloat(getComputedStyle(text).fontSize)}px "BGStatic"`;
    // Letter by letter at the SVG's own positions: its spacing and kerning exactly.
    const letters = text.textContent ?? "";
    for (let i = 0; i < letters.length; i++) {
      const at = text.getStartPositionOfChar(i);
      ctx.fillText(letters[i], at.x, at.y);
    }

    // feMorphology "dilate": the largest alpha within r, across then down.
    const pixels = ctx.getImageData(0, 0, w, h);
    const data = pixels.data;
    const r = Math.max(1, Math.round(k));
    const src = new Uint8Array(w * h);
    for (let i = 0; i < src.length; i++) src[i] = data[i * 4 + 3];
    const across = new Uint8Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let m = 0;
        for (let n = Math.max(0, x - r), end = Math.min(w - 1, x + r); n <= end; n++) if (src[y * w + n] > m) m = src[y * w + n];
        across[y * w + x] = m;
      }
    // The flood colour, read through a 1px canvas so any CSS colour form works.
    const dot = document.createElement("canvas").getContext("2d")!;
    dot.fillStyle = getComputedStyle(flood).floodColor;
    dot.fillRect(0, 0, 1, 1);
    const [red, green, blue] = dot.getImageData(0, 0, 1, 1).data;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let m = 0;
        for (let n = Math.max(0, y - r), end = Math.min(h - 1, y + r); n <= end; n++) if (across[n * w + x] > m) m = across[n * w + x];
        const i = y * w + x;
        data[i * 4] = red;
        data[i * 4 + 1] = green;
        data[i * 4 + 2] = blue;
        data[i * 4 + 3] = (m * (255 - src[i])) / 255; // "out": the ring without the letter
      }
    ctx.putImageData(pixels, 0, 0);

    drawn = key;
    canvas.toBlob((blob) => {
      if (!alive || !blob) return;
      const next = URL.createObjectURL(blob);
      image.addEventListener(
        "load",
        () => {
          text.style.visibility = "hidden";
          if (url) URL.revokeObjectURL(url);
          url = next;
        },
        { once: true },
      );
      image.setAttribute("x", String(x0));
      image.setAttribute("y", String(y0));
      image.setAttribute("width", String(w / k));
      image.setAttribute("height", String(h / k));
      image.setAttribute("href", next);
    });
  };

  const sizes = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(paint, 200);
  });
  paint();
  sizes.observe(svg);

  return () => {
    alive = false;
    window.clearTimeout(timer);
    sizes.disconnect();
    if (url) URL.revokeObjectURL(url);
  };
}
