/**
 * Worn paper for the bookshelf: loose, browned leaves beside the opening, and
 * faint torn edges round the whole page. Everything is drawn at build time from
 * a fixed seed, so every visit shows the same sheets and no script runs in the
 * browser. Styles are in globals.css (`.leaves`, `.worn`).
 */

type Point = [number, number];

function random(seed: number) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { next, jitter: (amount: number) => (next() - 0.5) * 2 * amount };
}

type Random = ReturnType<typeof random>;

const f = (n: number) => Math.round(n * 10) / 10;

/** A torn line from a to b: a small wobble all along, a deeper nick now and then. */
function ragged(r: Random, a: Point, b: Point, amp: number, steps: number, nick = 0.06): Point[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = i / steps;
    let d = r.jitter(amp);
    if (r.next() < nick) d += r.jitter(amp * 4);
    return [a[0] + dx * t + nx * d, a[1] + dy * t + ny * d];
  });
}

const trace = (points: Point[]) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join("");

/* ------------------------------------------------------------ loose leaves */

const W = 228;
const H = 310;
const X = -W / 2;
const Y = -H / 2;

/** Centre x, centre y and tilt of each leaf, back to front. */
const PLACES: [number, number, number][] = [
  [795, 212, -13],
  [1060, 202, 11],
  [995, 252, -6],
  [885, 234, 7],
  [945, 225, -2],
];

/** A line of writing, as dashes the length of words. */
function words(r: Random, from: number, y: number, to: number) {
  let d = "";
  let x = from;
  while (x < to - 6) {
    const length = Math.min(5 + r.next() * 20, to - x);
    d += `M${f(x)} ${f(y)}L${f(x + length)} ${f(y + r.jitter(0.4))}`;
    x += length + 4 + r.next() * 3;
  }
  return d;
}

function drawLeaves() {
  const r = random(7);
  return PLACES.map(([cx, cy, tilt], n) => {
    const ear = 24 + r.next() * 14;
    const outline = `${trace([
      ...ragged(r, [X, Y], [X + W - ear, Y], 1.8, 36),
      ...ragged(r, [X + W, Y + ear], [X + W, Y + H], 2.2, 48),
      ...ragged(r, [X + W, Y + H], [X, Y + H], 2.6, 40, 0.12),
      ...ragged(r, [X, Y + H], [X, Y], 2, 48),
    ])}Z`;
    // Brown age spots, most of them near the sides.
    const spots = Array.from({ length: 80 }, () => {
      const side = r.next() < 0.7;
      const x = X + (side ? (r.next() < 0.5 ? r.next() * W * 0.14 : W - r.next() * W * 0.14) : r.next() * W);
      const y = Y + r.next() * H;
      const opacity = 0.08 + r.next() * 0.22;
      const radius = r.next() * r.next() * 4.5 + 0.4;
      return { x: f(x), y: f(y), radius: f(radius), opacity: Math.round(opacity * 100) / 100 };
    });
    const creases = [0, 1].map(() => [f(X + r.next() * W), f(X + r.next() * W)]);
    const writing =
      n === PLACES.length - 1
        ? Array.from({ length: 16 }, (_, row) =>
            words(
              r,
              X + 26 + (row % 6 === 0 ? 14 : 0),
              Y + 68 + row * ((H - 98) / 16),
              row % 6 === 5 ? X + W * 0.55 : X + W - 26,
            ),
          ).join("")
        : "";
    return { cx, cy, tilt, ear: f(ear), outline, spots, creases, writing };
  });
}

export function LoosePages() {
  return (
    <div aria-hidden="true" className="leaves">
      <svg viewBox="640 0 570 450" preserveAspectRatio="xMaxYMid meet">
        <defs>
          <filter id="leaf-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="9" floodOpacity="0.45" />
          </filter>
          <radialGradient id="leaf-age" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={H * 0.72}>
            <stop offset="0.26" stopColor="#785424" stopOpacity="0" />
            <stop offset="1" stopColor="#6e461a" stopOpacity="0.38" />
          </radialGradient>
        </defs>
        {drawLeaves().map((leaf, n) => (
          <g key={n} transform={`translate(${leaf.cx} ${leaf.cy}) rotate(${leaf.tilt})`}>
            <clipPath id={`leaf-clip-${n}`}>
              <path d={leaf.outline} />
            </clipPath>
            <path d={leaf.outline} className={n % 2 ? "leaf-deep" : "leaf"} filter="url(#leaf-shadow)" />
            <g clipPath={`url(#leaf-clip-${n})`}>
              <path d={leaf.outline} fill="url(#leaf-age)" />
              {leaf.spots.map((s, i) => (
                <circle key={i} cx={s.x} cy={s.y} r={s.radius} fill="#784e1e" fillOpacity={s.opacity} />
              ))}
              {leaf.creases.map(([top, foot], i) => (
                <g key={i}>
                  <path className="leaf-crease-lit" d={`M${top} ${Y}L${foot} ${Y + H}`} />
                  <path className="leaf-crease-dark" d={`M${top + 2} ${Y}L${foot + 2} ${Y + H}`} />
                </g>
              ))}
              {leaf.writing ? (
                <>
                  <text x="0" y={Y + 42} textAnchor="middle" className="leaf-title">
                    Chapter one
                  </text>
                  <path d={leaf.writing} className="leaf-writing" />
                </>
              ) : null}
            </g>
            {/* the turned-down corner */}
            <path
              className="leaf-deep"
              d={`M${X + W - leaf.ear} ${Y}L${X + W - leaf.ear + 4} ${Y + leaf.ear - 2}L${X + W} ${Y + leaf.ear}Z`}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ----------------------------------------------------- the page's torn edge */

const TILE = 480;
const DEPTH = 40;
const LINE = 12;

/**
 * One torn edge as a mask tile that repeats without a seam: the torn line, the
 * browning that runs in from it, a few spots and small tears. `across` turns it
 * on its side, for the top and foot of the page.
 */
function edgeTile(seed: number, across: boolean) {
  const r = random(seed);
  const points = ragged(r, [LINE, 0], [LINE, TILE], 2.2, 120, 0.08);
  points[0] = [LINE, 0];
  points[points.length - 1] = [LINE, TILE];
  const edge = trace(points);
  const spots = Array.from({ length: 16 }, () => {
    const x = LINE + 3 + r.next() * r.next() * 24;
    const y = r.next() * TILE;
    return `<circle cx='${f(x)}' cy='${f(y)}' r='${f(0.5 + r.next() * 2)}' fill-opacity='${f(0.3 + r.next() * 0.6)}'/>`;
  }).join("");
  const tears = Array.from({ length: 4 }, () => {
    const [x, y] = points[4 + Math.floor(r.next() * 112)];
    return `M${f(x)} ${f(y)}l${f(5 + r.next() * 9)} ${f(r.jitter(7))}`;
  }).join("");
  const [width, height] = across ? [TILE, DEPTH] : [DEPTH, TILE];
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'>` +
    `<linearGradient id='g' gradientUnits='userSpaceOnUse' x1='${LINE}' x2='${DEPTH}' y1='0' y2='0'>` +
    `<stop offset='0' stop-opacity='.55'/><stop offset='1' stop-opacity='0'/></linearGradient>` +
    `<g${across ? " transform='matrix(0 1 1 0 0 0)'" : ""}>` +
    `<path d='${edge}L${DEPTH} ${TILE}L${DEPTH} 0Z' fill='url(#g)'/>` +
    `<path d='${edge}' fill='none' stroke='#000' stroke-width='1.2'/>` +
    `<path d='${tears}' fill='none' stroke='#000' stroke-width='.8'/>` +
    `${spots}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const EDGES = [
  { side: "l", mask: edgeTile(11, false) },
  { side: "r", mask: edgeTile(23, false) },
  { side: "t", mask: edgeTile(37, true) },
  { side: "b", mask: edgeTile(53, true) },
];

/** Goes inside a `.worn` element, which it frames without taking any clicks. */
export function WornEdges() {
  return (
    <div aria-hidden="true" className="worn-edges">
      {EDGES.map(({ side, mask }) => (
        <span key={side} className={`worn-edge worn-${side}`} style={{ maskImage: mask, WebkitMaskImage: mask }} />
      ))}
    </div>
  );
}
