type Pt = [number, number];
type Tone = "red" | "gold" | "green" | "ice" | "warm";

interface Tier {
  top: number;
  base: number;
  half: number;
  bumps: number;
}

const W = 260;
const H = 340;
const CX = W / 2;
const BOX = `0 0 ${W} ${H}`;
const DIP = 10;
const ICING = 9;
const STAR_Y = 26;
const MOUND = "M-40 350C20 326 70 314 130 313S240 326 300 350";

const TIERS: Tier[] = [
  { top: 150, base: 292, half: 120, bumps: 6 },
  { top: 104, base: 232, half: 96, bumps: 5 },
  { top: 64, base: 172, half: 72, bumps: 4 },
  { top: 30, base: 112, half: 48, bumps: 3 },
];

const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = ([x, y]: Pt) => `${r1(x)},${r1(y)}`;

const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};

function flank(tier: Tier, dir: 1 | -1): [Pt, Pt, Pt] {
  const h = tier.base - tier.top;
  return [[CX, tier.top], [CX + dir * tier.half * 0.35, tier.top + h * 0.6], [CX + dir * tier.half, tier.base]];
}

function flankAt(tier: Tier, dir: 1 | -1, y: number): Pt {
  const [a, c, b] = flank(tier, dir);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (quad(a, c, b, mid)[1] < y) lo = mid;
    else hi = mid;
  }
  return quad(a, c, b, (lo + hi) / 2);
}

const stepOf = (tier: Tier) => (2 * tier.half) / tier.bumps;
const bumpX = (tier: Tier, i: number) => CX + tier.half - (i + 0.5) * stepOf(tier);

function tierPath(tier: Tier, drop = 0): string {
  const [a, cr, br] = flank(tier, 1);
  const [, cl] = flank(tier, -1);
  const step = stepOf(tier);
  const y = tier.base + drop;
  let d = `M${pt([a[0], a[1] + drop])} Q${pt([cr[0], cr[1] + drop])} ${pt([br[0], y])}`;
  for (let i = 0; i < tier.bumps; i++) {
    d += ` Q${pt([br[0] - (i + 0.5) * step, y + DIP])} ${pt([br[0] - (i + 1) * step, y])}`;
  }
  return `${d} Q${pt([cl[0], cl[1] + drop])} ${pt([a[0], a[1] + drop])}Z`;
}

function icingPath(tier: Tier): string {
  const step = stepOf(tier);
  let d = "";
  for (let i = 0; i < tier.bumps; i++) {
    const x0 = CX + tier.half - i * step;
    const x1 = x0 - step;
    const xm = x0 - step / 2;
    d += `M${pt([x0, tier.base])} Q${pt([xm, tier.base + DIP])} ${pt([x1, tier.base])} Q${pt([xm, tier.base + DIP - ICING])} ${pt([x0, tier.base])}Z`;
  }
  return d;
}

interface Strand {
  a: Pt;
  c: Pt;
  b: Pt;
}

function strandFor(tier: Tier, upper?: Tier): Strand {
  const yA = upper ? upper.base + 22 : tier.top + (tier.base - tier.top) * 0.42;
  const yB = tier.base - 12;
  const a = flankAt(tier, -1, yA);
  const b = flankAt(tier, 1, yB);
  return { a, b, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9] };
}

const STRANDS = TIERS.map((tier, k) => strandFor(tier, TIERS[k + 1]));

const BULB_TONES: Tone[] = ["warm", "red", "gold", "green", "ice"];

interface Bulb {
  at: Pt;
  tone: Tone;
  group: number;
}

const BULBS: Bulb[] = STRANDS.flatMap(({ a, c, b }, k) => {
  const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15));
  return Array.from({ length: n }, (_, i) => ({
    at: quad(a, c, b, 0.07 + (i * 0.86) / (n - 1)),
    tone: BULB_TONES[(i + k * 2) % BULB_TONES.length],
    group: (i + k) % 3,
  }));
});

const BAUBLE_TONES: Tone[] = ["red", "gold", "ice"];

const BAUBLES = TIERS.slice(1).flatMap((tier, k) =>
  Array.from({ length: tier.bumps }, (_, i) => {
    const r = tier.half < 60 ? 4.5 : 5.5;
    const hook = tier.base + DIP / 2;
    return { tier: k + 1, x: bumpX(tier, i), hook, cy: hook + 2 + r, r, tone: BAUBLE_TONES[(i + k) % BAUBLE_TONES.length] };
  })
);

function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    return pt([cx + r * Math.cos(ang), cy + r * Math.sin(ang)]);
  });
  return `M${pts.join(" L")}Z`;
}

interface Gift {
  x: number;
  y: number;
  w: number;
  h: number;
  box: Tone;
  ribbon: Tone | "snow";
}

const GIFTS: Gift[] = [
  { x: 48, y: 309, w: 24, h: 15, box: "green", ribbon: "gold" },
  { x: 72, y: 293, w: 44, h: 31, box: "red", ribbon: "gold" },
  { x: 114, y: 300, w: 34, h: 24, box: "ice", ribbon: "snow" },
  { x: 156, y: 302, w: 30, h: 22, box: "gold", ribbon: "red" },
  { x: 190, y: 311, w: 20, h: 13, box: "red", ribbon: "snow" },
];

function Present({ x, y, w, h, box, ribbon }: Gift) {
  const lid = Math.min(8, h * 0.28);
  const band = Math.max(4, w * 0.16);
  const mid = x + w / 2;
  return (
    <g>
      <rect className={`xmas-fill--${box}`} x={x} y={y} width={w} height={h} rx={1.5} />
      <rect className="xmas-shade" x={x + w * 0.62} y={y} width={w * 0.38} height={h} />
      <rect className={`xmas-fill--${box}`} x={x - 2.5} y={y - lid / 2} width={w + 5} height={lid} rx={1.5} />
      <rect className="xmas-shade" x={x + w * 0.62} y={y - lid / 2} width={w * 0.38 + 2.5} height={lid} />
      <rect className={`xmas-fill--${ribbon}`} x={mid - band / 2} y={y - lid / 2} width={band} height={h + lid / 2} />
      <ellipse className={`xmas-fill--${ribbon}`} cx={mid - band * 0.9} cy={y - lid / 2 - 2.5} rx={band * 0.9} ry={band * 0.5} transform={`rotate(-24 ${mid - band * 0.9} ${y - lid / 2 - 2.5})`} />
      <ellipse className={`xmas-fill--${ribbon}`} cx={mid + band * 0.9} cy={y - lid / 2 - 2.5} rx={band * 0.9} ry={band * 0.5} transform={`rotate(24 ${mid + band * 0.9} ${y - lid / 2 - 2.5})`} />
    </g>
  );
}

function Lights({ group }: { group: number }) {
  return (
    <svg className={`xmas-lights xmas-lights--${group}`} viewBox={BOX}>
      {BULBS.filter((b) => b.group === group).map(({ at: [x, y], tone }) => (
        <g key={`${x},${y}`} className={`xmas-fill--${tone}`}>
          <circle cx={r1(x)} cy={r1(y)} r={6.5} opacity={0.16} />
          <circle cx={r1(x)} cy={r1(y)} r={4} opacity={0.32} />
          <circle cx={r1(x)} cy={r1(y)} r={2.2} />
        </g>
      ))}
    </svg>
  );
}

export function XmasTree() {
  return (
    <div className="xmas-tree">
      <svg className="xmas-tree-glow" viewBox={BOX}>
        <defs>
          <radialGradient id="xmas-glow">
            <stop offset="0" className="xmas-stop--gold" stopOpacity={0.55} />
            <stop offset="0.3" className="xmas-stop--gold" stopOpacity={0.22} />
            <stop offset="0.65" className="xmas-stop--gold" stopOpacity={0.06} />
            <stop offset="1" className="xmas-stop--gold" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={CX} cy={STAR_Y} r={48} fill="url(#xmas-glow)" />
      </svg>
      <svg className="xmas-tree-art" viewBox={BOX}>
        <defs>
          <linearGradient id="xmas-pine" gradientUnits="userSpaceOnUse" x1={CX - 120} y1={0} x2={CX + 120} y2={0}>
            <stop offset="0" className="xmas-stop--pine-lit" />
            <stop offset="0.55" className="xmas-stop--pine" />
            <stop offset="1" className="xmas-stop--pine-deep" />
          </linearGradient>
          <linearGradient id="xmas-icing" gradientUnits="userSpaceOnUse" x1={CX - 120} y1={0} x2={CX + 120} y2={0}>
            <stop offset="0" className="xmas-stop--snow" stopOpacity={0.95} />
            <stop offset="1" className="xmas-stop--snow" stopOpacity={0.45} />
          </linearGradient>
          <linearGradient id="xmas-star" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="xmas-stop--warm" />
            <stop offset="1" className="xmas-stop--gold" />
          </linearGradient>
          <linearGradient id="xmas-mound-edge" gradientUnits="userSpaceOnUse" x1={-40} y1={0} x2={300} y2={0}>
            <stop offset="0" className="xmas-stop--edge" stopOpacity={0} />
            <stop offset="0.3" className="xmas-stop--edge" />
            <stop offset="0.7" className="xmas-stop--edge" />
            <stop offset="1" className="xmas-stop--edge" stopOpacity={0} />
          </linearGradient>
        </defs>

        <path className="xmas-ground-front" d={MOUND + "V420H-40Z"} />
        <path d={MOUND} fill="none" stroke="url(#xmas-mound-edge)" strokeWidth={1.3} />
        <rect className="xmas-fill--trunk" x={CX - 9} y={282} width={18} height={20} />

        {TIERS.map((tier, k) => (
          <g key={tier.top}>
            {k > 0 && <path className="xmas-shade" d={tierPath(tier, 6)} />}
            <path d={tierPath(tier)} fill="url(#xmas-pine)" />
            <path d={icingPath(tier)} fill="url(#xmas-icing)" />
            <path
              className="xmas-strand"
              d={`M${pt(STRANDS[k].a)} Q${pt(STRANDS[k].c)} ${pt(STRANDS[k].b)}`}
            />
            {BAUBLES.filter((b) => b.tier === k).map((b) => (
              <g key={b.x}>
                <line className="xmas-strand" x1={r1(b.x)} y1={b.hook} x2={r1(b.x)} y2={b.cy - b.r} />
                <circle className={`xmas-fill--${b.tone}`} cx={r1(b.x)} cy={b.cy} r={b.r} />
                <circle className="xmas-shine" cx={r1(b.x - b.r * 0.35)} cy={b.cy - b.r * 0.35} r={b.r * 0.32} />
              </g>
            ))}
          </g>
        ))}

        {GIFTS.map((g) => (
          <Present key={g.x} {...g} />
        ))}

        <path d={starPath(CX, STAR_Y, 15, 6.4)} fill="url(#xmas-star)" />
      </svg>
      {[0, 1, 2].map((g) => (
        <Lights key={g} group={g} />
      ))}
    </div>
  );
}

export default function XmasArt() {
  return (
    <div className="xmas-scene" aria-hidden="true">
      <div className="xmas-garland">
        <span className="xmas-garland-wire" />
        <span className="xmas-garland-bulbs xmas-garland-bulbs--0" />
        <span className="xmas-garland-bulbs xmas-garland-bulbs--1" />
        <span className="xmas-garland-bulbs xmas-garland-bulbs--2" />
      </div>
      <svg className="xmas-ground" viewBox="0 0 1000 120" preserveAspectRatio="none">
        <path className="xmas-ground-back" d="M0 58C150 28 310 72 480 48S800 26 1000 54V120H0Z" />
        <path className="xmas-ground-front" d="M0 88C190 62 360 100 560 80S860 64 1000 84V120H0Z" />
        <path className="xmas-ground-edge" d="M0 88C190 62 360 100 560 80S860 64 1000 84" />
      </svg>
      <XmasTree />
    </div>
  );
}
