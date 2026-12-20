/*
 * The giant two-line name. MOHAMED is a dim fill, HISHAM an outline made by dilating
 * the glyphs (never a stroke: the face's inner contours would show). A radial mask
 * follows the pointer and fills the letters under it.
 *
 * The numbers below are what fitName() measures with the static 700 face, baked in so
 * the prerendered page is already composed. fitName() runs again once the face loads.
 */
export const NAME_BOX = { x: -225.85, y: -19.06, width: 453.77, height: 246.06, fontSize: 108.311, secondY: 191.778, lens: 58 };

/** Fit HISHAM to 80% of MOHAMED, stack the lines and frame them. */
export function fitName(name: Element) {
  const first = name.querySelector<SVGTextElement>(".t1");
  const second = [...name.querySelectorAll<SVGTextElement>(".t2")];
  const radial = name.querySelector("radialGradient");
  const wipe = name.querySelector("clipPath rect");
  if (!first || !second.length || !radial || !wipe) return 0;
  const width = first.getBBox().width;
  second.forEach((t) => (t.style.fontSize = ""));
  const size = (100 * width * 0.8) / (second[0].getComputedTextLength() || width);
  second.forEach((t) => (t.style.fontSize = `${size}px`));
  second.forEach((t) => t.setAttribute("y", "80"));
  const height = second[0].getBBox().height;
  second.forEach((t) => t.setAttribute("y", String(80 + height * 0.86)));
  // Each line's own box: the entrance's offset on its group must not enter the measure.
  const a = first.getBBox();
  const b = second[0].getBBox();
  const left = Math.min(a.x, b.x);
  const top = Math.min(a.y, b.y);
  const box = {
    x: left,
    y: top,
    width: Math.max(a.x + a.width, b.x + b.width) - left,
    height: Math.max(a.y + a.height, b.y + b.height) - top,
  };
  name.querySelectorAll("svg").forEach((svg) => svg.setAttribute("viewBox", `${box.x - 6} ${box.y - 6} ${box.width + 12} ${box.height + 12}`));
  radial.setAttribute("r", (height * 0.45).toFixed(0));
  wipe.setAttribute("x", String(box.x - 6));
  wipe.setAttribute("y", String(box.y - 6));
  wipe.setAttribute("height", String(box.height + 12));
  return box.width + 12;
}

export default function BigName() {
  const { x, y, width, height, fontSize, secondY, lens } = NAME_BOX;
  const second = { x: 0, y: secondY, textAnchor: "middle" as const, style: { fontSize } };
  return (
    <h1 className="name" aria-label="Mohamed Hisham" translate="no">
      <svg className="big" viewBox={`${x} ${y} ${width} ${height}`} aria-hidden="true">
        <defs>
          <filter id="hs-outline" x="-5%" y="-5%" width="110%" height="110%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="d" />
            <feComposite in="d" in2="SourceAlpha" operator="out" result="o" />
            <feFlood className="flood" />
            <feComposite in2="o" operator="in" />
          </filter>
          <clipPath id="hs-wipe">
            <rect x={x} y={y} width={width} height={height} />
          </clipPath>
        </defs>
        <g className="l1">
          <text className="t1" x="0" y="80" textAnchor="middle">
            MOHAMED
          </text>
        </g>
        <g className="l2">
          <g clipPath="url(#hs-wipe)">
            <text className="t2 t2-outline" filter="url(#hs-outline)" {...second}>
              HISHAM
            </text>
            {/* The outline rasterised once (name-outline.ts); the text above then stops painting. */}
            <image className="t2-img" preserveAspectRatio="none" />
          </g>
        </g>
      </svg>
      {/* The pointer lens has its own layer: moving it never redraws the outline. */}
      <svg className="big-lens" viewBox={`${x} ${y} ${width} ${height}`} aria-hidden="true">
        <defs>
          <radialGradient id="hs-radial" gradientUnits="userSpaceOnUse" r={lens} cx="-900" cy="-900">
            <stop offset="0" stopColor="white" />
            <stop offset=".7" stopColor="white" stopOpacity=".5" />
            <stop offset="1" stopColor="black" />
          </radialGradient>
          <mask id="hs-lens">
            <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#hs-radial)" />
          </mask>
        </defs>
        <g className="l1">
          <text className="t1l" x="0" y="80" textAnchor="middle" mask="url(#hs-lens)">
            MOHAMED
          </text>
        </g>
        <g className="l2">
          <text className="t2 t2-fill" mask="url(#hs-lens)" {...second}>
            HISHAM
          </text>
        </g>
      </svg>
    </h1>
  );
}
