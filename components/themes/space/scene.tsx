import { memo } from "react";
import { useLook, usePalette, useThemeAccent } from "@/lib/look";

const H = 4.6;
const OUTLINE = 0.45;

interface CloudDef {
  x: number;
  y: number;
  s: number;
  solid: boolean;
  /** Where the ribbon turns: row 0 runs from turns[0] to turns[1], row 1 back to turns[2], and so on. */
  turns: number[];
  /** Loose pills: [x, row, width]. */
  pills?: [number, number, number][];
}

const CLOUDS: CloudDef[] = [
  { x: 40, y: 108, s: 0.96, solid: true, turns: [0, 40, 12, 54, 20], pills: [[46, 0, 8], [0, 3, 7]] },
  { x: 118, y: 54, s: 0.88, solid: false, turns: [20, 62, 8, 48, 30], pills: [[68, 2, 8]] },
  { x: 146, y: 96, s: 0.74, solid: true, turns: [0, 28, 8, 34], pills: [[34, 0, 5]] },
  { x: 2, y: 74, s: 0.88, solid: false, turns: [0, 40, 14, 52] },
  { x: 42, y: 48, s: 0.66, solid: false, turns: [8, 36, 0, 30], pills: [[42, 1, 6]] },
];

function ribbon(c: CloudDef, step: number): string {
  const r = step / 2;
  const y = (row: number) => H / 2 + row * step;
  let d = `M${c.turns[0]} ${y(0)}H${c.turns[1]}`;
  for (let i = 1; i < c.turns.length - 1; i++) {
    d += `A${r} ${r} 0 0 ${i % 2} ${c.turns[i]} ${y(i)}H${c.turns[i + 1]}`;
  }
  for (const [x, row, w] of c.pills ?? []) d += `M${x} ${y(row)}h${w}`;
  return d;
}

const SOLID_CLOUDS = CLOUDS.filter((c) => c.solid).map((c) => ({
  transform: `translate(${c.x} ${c.y}) scale(${c.s})`,
  d: ribbon(c, H - 0.5),
}));
const LINE_CLOUDS = CLOUDS.filter((c) => !c.solid).map((c) => ({
  transform: `translate(${c.x} ${c.y}) scale(${c.s})`,
  d: ribbon(c, H + 1.4),
}));

const Clouds = memo(function Clouds() {
  return (
    <div className="space-clouds">
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
        <defs>
          {/* One shared mask for all hollow outline clouds instead of per-cloud mask buffers. */}
          <mask id="space-cloud-hollow" maskUnits="userSpaceOnUse" x={-20} y={-20} width={240} height={240}>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {LINE_CLOUDS.map((c, i) => (
                <g key={i} transform={c.transform}>
                  <path d={c.d} stroke="#fff" strokeWidth={H} />
                  <path d={c.d} stroke="#000" strokeWidth={H - OUTLINE * 2} />
                </g>
              ))}
            </g>
          </mask>
        </defs>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g mask="url(#space-cloud-hollow)">
            {LINE_CLOUDS.map((c, i) => (
              <path key={i} className="space-cloud-line" transform={c.transform} d={c.d} strokeWidth={H} />
            ))}
          </g>
          {SOLID_CLOUDS.map((c, i) => (
            <g key={i} transform={c.transform}>
              <path className="space-cloud-edge" d={c.d} strokeWidth={H + 0.9} />
              <path className="space-cloud-solid" d={c.d} strokeWidth={H} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
});

/* ── Vale ──
   Moonlit Spark's landscape, after Chinese ink-wash painting (shanshui): ranges of
   peaks that pale as they recede into mist, brushed with texture strokes and
   touched with gold where the moon lights the ridges; a still lake that
   mirrors them, a fisherman's boat, and pines on the rocks in front. The box
   is 16:9 (1600 × 900) and covers the screen, anchored to the bottom;
   space.css puts the moon at MOON in the same box. */

type Pt = [x: number, y: number];

const MOON = { x: 800, y: 234, r: 160 };
const LAKE_Y = 636;

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const f1 = (n: number) => n.toFixed(1);

/** A smooth line through the points (Catmull-Rom); `tension` lower is sharper. */
function curve(p: Pt[], tension = 0.14): string {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    d += `C${f1(p1[0] + (p2[0] - p0[0]) * tension)} ${f1(p1[1] + (p2[1] - p0[1]) * tension)} ${f1(p2[0] - (p3[0] - p1[0]) * tension)} ${f1(p2[1] - (p3[1] - p1[1]) * tension)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** A range: its ridge line, closed down to `base`. */
function range(p: Pt[], base = 900): string {
  return `${curve(p)}L${p[p.length - 1][0]} ${base}L${p[0][0]} ${base}Z`;
}

/** A range mirrored into the lake: points below `base` stay on the shoreline so nothing flips above the horizon. */
function mirrorRange(p: Pt[], base = LAKE_Y): string {
  return range(p.map(([x, y]) => [x, Math.min(y, base)]), base);
}

/** Hemp-fibre texture strokes (pima cun) running down the slopes along each ridge. */
function cun(p: Pt[], seed: number): string {
  const r = seeded(seed);
  let d = "";
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = p[i];
    if (y > p[i - 1][1] || y > p[i + 1][1]) continue;
    for (const dir of [-1, 1]) {
      const nb = p[i + dir];
      const dx = nb[0] - x;
      const dy = nb[1] - y;
      const slope = Math.atan2(dy, dx);
      for (let k = 0; k < 4; k++) {
        const t = 0.12 + k * 0.16 + r() * 0.08;
        const sx = x + dx * t + dir * (2 + r() * 4);
        const sy = y + dy * t + 6 + k * 6 + r() * 5;
        const len = 28 + r() * 58;
        const ang = slope + dir * (-0.12 + r() * 0.22);
        const ex = sx + Math.cos(ang) * len;
        const ey = sy + Math.abs(Math.sin(ang)) * len + len * 0.35;
        const cx = (sx + ex) / 2 + dir * (4 + r() * 8);
        const cy = (sy + ey) / 2 - 4 + r() * 6;
        d += `M${f1(sx)} ${f1(sy)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`;
      }
    }
  }
  return d;
}

const FAR: Pt[] = [[0, 470], [120, 430], [210, 384], [280, 420], [360, 404], [450, 352], [540, 392], [640, 372], [712, 352], [796, 326], [872, 356], [940, 392], [990, 378], [1080, 330], [1160, 372], [1260, 350], [1380, 300], [1460, 352], [1540, 332], [1600, 360]];
const FAR2: Pt[] = [[0, 520], [90, 480], [180, 442], [250, 472], [330, 432], [420, 472], [520, 500], [640, 484], [760, 512], [880, 492], [960, 452], [1040, 404], [1100, 432], [1180, 412], [1260, 462], [1360, 432], [1460, 472], [1600, 452]];
const MID_LEFT: Pt[] = [[-20, 600], [60, 520], [120, 472], [170, 412], [200, 380], [232, 402], [270, 360], [312, 410], [362, 452], [420, 500], [490, 540], [570, 584], [660, 616], [760, 640], [880, 652]];
const MID_RIGHT: Pt[] = [[700, 652], [800, 640], [870, 604], [924, 546], [978, 500], [1020, 432], [1060, 382], [1092, 330], [1122, 298], [1152, 342], [1192, 320], [1234, 382], [1282, 420], [1334, 398], [1388, 458], [1452, 500], [1524, 522], [1620, 500]];
/** The ridges the moon lights, picked out in gold. */
const GOLD_LEFT: Pt[] = [[200, 381], [232, 403], [270, 361], [312, 411], [362, 453], [412, 494]];
const GOLD_RIGHT: Pt[] = [[942, 530], [978, 501], [1020, 433], [1060, 383], [1092, 331], [1122, 299], [1142, 326]];

/** Craggy foreground boulders & terraced shores, with a subtle inner ledge for ink depth. */
const ROCK_LEFT =
  "M0 900V558L44 552C76 550 108 564 136 572L174 584C212 596 244 612 276 632L308 656C334 670 356 680 370 704L388 738C404 768 416 802 426 838L438 900Z";
const ROCK_LEFT_LEDGE =
  "M0 618C48 612 94 624 146 644C198 664 252 696 300 736C340 770 364 824 382 900H0Z";
const ROCK_LEFT_RIM: Pt[] = [[24, 555], [88, 560], [158, 580], [234, 608], [304, 653], [358, 686]];

const SHORE_RIGHT =
  "M1600 900V696L1546 692C1496 692 1456 704 1408 708L1354 714C1314 714 1278 712 1244 722L1196 736C1162 748 1134 762 1114 780C1098 795 1096 814 1112 830C1142 856 1218 874 1316 884C1414 892 1508 896 1600 896Z";
const SHORE_RIGHT_LEDGE =
  "M1600 900V748C1520 744 1446 756 1372 762C1294 768 1222 782 1168 806C1146 816 1142 832 1162 848C1214 876 1344 892 1600 896Z";
const SHORE_RIGHT_RIM: Pt[] = [[1554, 693], [1474, 701], [1394, 710], [1312, 715], [1234, 725], [1166, 749]];

const ISLAND =
  "M514 715C534 700 562 690 590 686L620 685C648 686 672 692 690 703C704 711 706 719 694 723C654 729 558 729 524 725C512 723 508 719 514 715Z";

/** Wisps of cloud drawn across the moon's face, ending in curls. */
const SWIRLS = [
  "M690 190C720 172 760 176 790 196C806 207 828 206 836 192C842 180 832 168 820 174C812 178 814 188 822 188",
  "M716 262C750 246 790 250 818 268C840 280 872 276 884 258C892 246 884 232 870 236C860 240 862 252 872 252",
  "M768 314C794 302 826 306 846 320C858 328 876 324 880 312",
  "M736 148C760 138 790 140 806 152",
];
const SPARKS: [number, number, number][] = [[760, 226, 10], [842, 212, 6], [792, 288, 5], [726, 242, 4], [868, 286, 4]];
const spark = (x: number, y: number, s: number) =>
  `M${x} ${y - s}L${f1(x + s * 0.22)} ${f1(y - s * 0.22)}L${x + s} ${y}L${f1(x + s * 0.22)} ${f1(y + s * 0.22)}L${x} ${y + s}L${f1(x - s * 0.22)} ${f1(y + s * 0.22)}L${x - s} ${y}L${f1(x - s * 0.22)} ${f1(y - s * 0.22)}Z`;

const SWIRLS_D = SWIRLS.join("");
const SPARKS_D = SPARKS.map(([x, y, s]) => spark(x, y, s)).join("");

/** The lake: long faint ripple lines, and the moon's broken shimmer path (bucketed into 3 flat paths). */
const LAKE_LINES: [number, number, number][] = [[120, 662, 300], [560, 676, 220], [1180, 668, 260], [300, 712, 380], [900, 760, 200], [520, 800, 340], [160, 846, 260], [700, 868, 300]];
const LAKE_LINES_D = LAKE_LINES.map(([x, y, w]) => `M${x} ${y}h${w}`).join("");

function moonShimmerBuckets(): { o: string; d: string }[] {
  const r = seeded(31);
  const buckets = [
    { o: "0.80", d: "" },
    { o: "0.52", d: "" },
    { o: "0.28", d: "" },
  ];
  const rows = 15;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const y = LAKE_Y + 9 + Math.pow(t, 1.12) * 244;
    const span = 52 + t * 140;
    const baseO = 0.88 - t * 0.56;
    const segs = i < 3 ? 1 : i < 9 ? 2 : 3;
    let cursor = MOON.x - span / 2 + (r() - 0.5) * 18;
    for (let s = 0; s < segs; s++) {
      const remain = MOON.x + span / 2 - cursor;
      if (remain < 14) break;
      const w = Math.min(remain, (span / segs) * (0.42 + r() * 0.44));
      const o = baseO * (0.72 + r() * 0.28);
      const bi = o >= 0.65 ? 0 : o >= 0.4 ? 1 : 2;
      buckets[bi].d += `M${f1(cursor)} ${f1(y + (r() - 0.5) * 2.2)}h${f1(w)}`;
      cursor += w + 10 + r() * (14 + t * 18);
    }
  }
  return buckets;
}
const MOON_SHIMMER_BUCKETS = moonShimmerBuckets();

const BOAT_BODY_D =
  "M-58-7C-46-3-24-2 0-2C24-2 46-4 58-9C52 1 36 6 4 6C-28 6-48 2-58-7Z" +
  "M-24-3C-21-19 2-21 10-3Z" +
  "M22-3L25-16L31-16L33-3Z" +
  "M18-16C23-18 26-23 28-24C30-23 33-18 38-16C32-15 24-15 18-16Z";

function Boat({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="ms-wake" d="M-64 7C-34 11 32 11 66 5M-44 13C-20 16 26 16 48 12M-20 18C-4 20 16 20 30 18" />
      <path className="ms-boat" d={BOAT_BODY_D} />
      <path className="ms-rod" d="M30-13Q52-34 72-42M-47-4L-52-13" />
      <path className="ms-line" d="M72-42Q73-18 71 7" />
      <circle className="ms-lantern-glow" cx={-52} cy={-11} r={7} />
      <circle className="ms-lantern" cx={-52} cy={-11} r={1.8} />
      <ellipse className="ms-lantern-glow" cx={-52} cy={12} rx={9} ry={1.6} />
    </g>
  );
}

/* ── Trees ──
   Pines drawn as dual-tone ink shadows: a deep silhouette body (--ms-tree-shade)
   paired with a softer moon-facing shadow plane (--ms-tree-lit) along the upper
   and moonward edges of the trunk, limbs, and terraced pine canopies. */

type Pad = [cx: number, cy: number, w: number, h: number, seed?: number];
type Limb = [line: Pt[], w0: number, w1: number, flare?: number];
interface TreeDesign { limbs: Limb[]; pads: Pad[] }

/** A filled limb along `line`, `w0` wide at its start and `w1` at its tip.
    Optional `flare` widens the very base so trunks grip the rock naturally. */
function taper(line: Pt[], w0: number, w1: number, flare = 0): string {
  const n = line.length;
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const t = i / (n - 1);
    const rootBoost = i === 0 ? flare : i === 1 ? flare * 0.25 : 0;
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.85) + rootBoost) / 2;
    L.push([+(line[i][0] + nx * w).toFixed(1), +(line[i][1] + ny * w).toFixed(1)]);
    R.push([+(line[i][0] - nx * w).toFixed(1), +(line[i][1] - ny * w).toFixed(1)]);
  }
  R.reverse();
  return `${curve(L, 0.16)}L${R[0][0]} ${R[0][1]}${curve(R, 0.16).replace(/^M[^C]*/, "")}Z`;
}

/** Smooth, calm shanshui shadow canopy: 2–3 gently stepped asymmetric tiers
    tapering out to pointed brush tips with a quiet, flat-undulating base. */
function shadowCanopy([cx, cy, w, h, seed = 1]: Pad, lit = 0): string {
  const r = seeded(seed * 89 + Math.round(Math.abs(cx * 3 + cy * 5)) + 11);
  const hw = w / 2;
  const x0 = cx - hw;
  const x1 = cx + hw;
  // Subtle asymmetric peak bias, nudged slightly toward the moon when `lit` is set
  const peakShift = (r() - 0.5) * 0.22 + lit * 0.08;
  const px = cx + hw * peakShift;
  const py = cy - h;

  // Left shoulder step & right shoulder step for a serene terraced pine silhouette
  const lsX = x0 + w * (0.22 + r() * 0.09);
  const lsY = cy - h * (0.56 + r() * 0.14);
  const rsX = x1 - w * (0.22 + r() * 0.09);
  const rsY = cy - h * (0.54 + r() * 0.15);

  // Subtle dip before rising to the main crown
  const ldX = lsX + (px - lsX) * 0.34;
  const ldY = lsY + h * (0.08 + r() * 0.06);
  const rdX = rsX - (rsX - px) * 0.34;
  const rdY = rsY + h * (0.08 + r() * 0.06);

  // Quiet flat-terraced underside
  const baseL = cy + h * 0.12;
  const baseM = cy + h * 0.05;
  const baseR = cy + h * 0.11;

  let d = `M${f1(x0)} ${f1(cy + h * 0.04)}`;
  // Left brush tip -> left shoulder
  d += `C${f1(x0 + w * 0.05)} ${f1(cy - h * 0.34)} ${f1(lsX - w * 0.08)} ${f1(lsY - h * 0.04)} ${f1(lsX)} ${f1(lsY)}`;
  // Left shoulder notch -> main crown
  d += `Q${f1((lsX + ldX) / 2)} ${f1(ldY)} ${f1(ldX)} ${f1(ldY)}`;
  d += `C${f1(ldX + (px - ldX) * 0.35)} ${f1(py + h * 0.04)} ${f1(px - w * 0.08)} ${f1(py)} ${f1(px)} ${f1(py)}`;
  // Main crown -> right shoulder notch
  d += `C${f1(px + w * 0.08)} ${f1(py)} ${f1(rdX - (rdX - px) * 0.35)} ${f1(py + h * 0.05)} ${f1(rdX)} ${f1(rdY)}`;
  d += `Q${f1((rdX + rsX) / 2)} ${f1(rdY)} ${f1(rsX)} ${f1(rsY)}`;
  // Right shoulder -> right brush tip
  d += `C${f1(rsX + w * 0.08)} ${f1(rsY - h * 0.04)} ${f1(x1 - w * 0.05)} ${f1(cy - h * 0.32)} ${f1(x1)} ${f1(cy + h * 0.04)}`;
  // Calm horizontal shadow underside
  d += `Q${f1(cx + hw * 0.45)} ${f1(baseR + h * 0.06)} ${f1(cx + hw * 0.05)} ${f1(baseM)}`;
  d += `Q${f1(cx - hw * 0.45)} ${f1(baseL + h * 0.06)} ${f1(x0)} ${f1(cy + h * 0.04)}Z`;
  return d;
}

/** Shaded lower/inner body of a canopy pad: leaves a crisp moon-facing dual-tone rim on top & moonward side. */
function shadowCore([cx, cy, w, h, seed = 1]: Pad, lit: number): string {
  return shadowCanopy(
    [cx - lit * (w * 0.045 + 1.4), cy + h * 0.19, w * 0.93, h * 0.78, seed],
    -lit * 0.5,
  );
}

type TreeKind = "umbrella" | "cliff" | "guest" | "pagoda" | "twin" | "juniper" | "windswept" | "saplings" | "gnarled";

const TREES: Record<TreeKind, TreeDesign> = {
  /** A tall mountain stone pine: sinuous trunk forking into a broad tiered canopy. */
  umbrella: {
    limbs: [
      [[[0, 0], [-3, -38], [5, -82], [-3, -124], [5, -162]], 10, 4.2, 5],
      [[[2, -138], [-22, -150], [-48, -158], [-64, -160]], 4.8, 1.5],
      [[[-24, -151], [-14, -168], [-20, -174]], 2.6, 1.2],
      [[[3, -150], [28, -158], [54, -162], [68, -162]], 4.6, 1.5],
      [[[26, -157], [22, -172], [26, -178]], 2.5, 1.2],
      [[[4, -160], [2, -176], [4, -184]], 3.2, 1.3],
    ],
    pads: [
      [-62, -160, 72, 14, 1],
      [-22, -174, 62, 13, 2],
      [6, -184, 78, 15, 3],
      [34, -174, 58, 12, 4],
      [64, -162, 70, 14, 5],
    ],
  },

  /** Huangshan cliff pine: roots buried into the crag, twisting out over the water. */
  cliff: {
    limbs: [
      [[[-18, 14], [2, -2], [24, -12], [50, -6], [72, 12], [92, 34], [112, 48], [128, 52]], 10, 2.6, 4],
      [[[22, -10], [8, -22], [-6, -26]], 4.0, 1.4],
      [[[58, 2], [84, -4], [108, -2], [126, 2]], 4.5, 1.5],
      [[[74, 18], [58, 28], [46, 32]], 3.2, 1.3],
      [[[96, 40], [124, 34], [142, 34]], 3.4, 1.3],
    ],
    pads: [
      [-6, -26, 52, 11, 6],
      [114, -2, 68, 13, 7],
      [84, -8, 50, 10, 8],
      [44, 32, 48, 10, 9],
      [138, 34, 60, 12, 10],
      [122, 52, 70, 13, 11],
    ],
  },

  /** Welcoming-Guest Pine (Yingkesong): one majestic horizontal bough held out to greet the lake. */
  guest: {
    limbs: [
      [[[0, 0], [-5, -34], [-1, -68], [7, -102], [16, -130]], 11, 3.8, 6],
      [[[1, -76], [-34, -82], [-76, -80], [-116, -74], [-146, -68]], 6.8, 1.8],
      [[[-42, -82], [-52, -94], [-60, -98]], 3.2, 1.2],
      [[[-88, -78], [-98, -88], [-106, -92]], 2.8, 1.2],
      [[[4, -92], [-18, -102], [-34, -106]], 3.6, 1.3],
      [[[10, -112], [28, -116], [46, -116]], 3.8, 1.4],
      [[[15, -126], [24, -138], [30, -144]], 2.8, 1.2],
    ],
    pads: [
      [-146, -68, 70, 13, 12],
      [-104, -90, 62, 12, 13],
      [-62, -98, 58, 11, 14],
      [-34, -106, 48, 10, 15],
      [44, -116, 56, 11, 16],
      [14, -130, 62, 12, 17],
      [30, -144, 46, 10, 18],
    ],
  },

  /** Tiered mountain pine: gently curving spire with asymmetric staggered horizontal limbs. */
  pagoda: {
    limbs: [
      [[[0, 0], [-2, -48], [3, -98], [-1, -148], [2, -192]], 8.5, 2.2, 4],
      [[[0, -48], [-22, -52], [-44, -52]], 4.0, 1.3],
      [[[1, -76], [20, -80], [42, -82]], 3.8, 1.3],
      [[[2, -106], [-18, -110], [-36, -112]], 3.5, 1.2],
      [[[1, -132], [16, -136], [32, -138]], 3.2, 1.2],
      [[[0, -158], [-12, -160], [-24, -162]], 2.8, 1.1],
      [[[1, -176], [10, -178], [18, -180]], 2.4, 1.0],
    ],
    pads: [
      [-44, -52, 70, 12, 19],
      [42, -82, 66, 12, 20],
      [-36, -112, 58, 11, 21],
      [32, -138, 52, 10, 22],
      [-24, -162, 44, 9.5, 23],
      [18, -180, 36, 9, 24],
      [2, -194, 30, 8.5, 25],
    ],
  },

  /** Paired mountain pines from one gnarled root, reaching apart then curving gently. */
  twin: {
    limbs: [
      [[[0, 0], [-6, -34], [-20, -76], [-34, -114], [-40, -132]], 9.5, 3.2, 5],
      [[[-24, -88], [-48, -96], [-64, -98]], 4.0, 1.4],
      [[[-32, -110], [-18, -120], [-10, -124]], 3.0, 1.2],
      [[[2, 0], [8, -42], [18, -90], [28, -136], [24, -164]], 9.0, 3.0, 4],
      [[[20, -102], [44, -110], [60, -112]], 4.0, 1.4],
      [[[26, -132], [44, -140], [54, -142]], 3.4, 1.2],
      [[[26, -142], [10, -150], [2, -154]], 2.8, 1.2],
    ],
    pads: [
      [-64, -98, 52, 10, 26],
      [-40, -132, 66, 12, 27],
      [-10, -124, 46, 9.5, 28],
      [60, -112, 50, 10, 29],
      [52, -142, 50, 10, 30],
      [2, -154, 46, 9.5, 31],
      [24, -164, 58, 12, 32],
    ],
  },

  /** Classical lakeside cypress / juniper: layered shadow spire with crooked stem. */
  juniper: {
    limbs: [
      [[[0, 0], [-3, -34], [2, -74], [-2, -118], [1, -158]], 8.5, 2.2, 4.5],
      [[[-1, -54], [-24, -62], [-36, -64]], 3.8, 1.3],
      [[[1, -64], [22, -72], [34, -74]], 3.8, 1.3],
      [[[0, -90], [-20, -98], [-30, -100]], 3.4, 1.2],
      [[[0, -104], [18, -112], [26, -114]], 3.2, 1.2],
      [[[-1, -126], [-12, -132], [-18, -134]], 2.6, 1.1],
    ],
    pads: [
      [-28, -62, 60, 16, 33],
      [28, -70, 58, 15, 34],
      [-2, -74, 72, 18, 35],
      [-22, -96, 54, 15, 36],
      [20, -106, 52, 14, 37],
      [-1, -110, 60, 16, 38],
      [-14, -130, 44, 13, 39],
      [10, -136, 40, 12, 40],
      [1, -152, 34, 14, 41],
    ],
  },

  /** Windswept cliff pine: bowed strongly to the right, every limb and pad streaming with the gale. */
  windswept: {
    limbs: [
      [[[0, 0], [4, -30], [22, -64], [54, -90], [92, -106], [134, -112]], 9.5, 2.4, 5],
      [[[26, -68], [46, -74], [64, -74]], 4.0, 1.3],
      [[[58, -92], [86, -96], [110, -94]], 4.2, 1.4],
      [[[90, -104], [122, -102], [148, -96]], 3.6, 1.3],
      [[[42, -82], [62, -102], [82, -108]], 3.2, 1.2],
    ],
    pads: [
      [62, -74, 48, 9.5, 42],
      [82, -108, 56, 11, 43],
      [108, -94, 58, 11, 44],
      [134, -112, 70, 13, 45],
      [152, -96, 52, 10, 46],
    ],
  },

  /** Two young lakeside pines leaning gently apart on the islet. */
  saplings: {
    limbs: [
      [[[0, 0], [-2, -26], [-5, -52], [-4, -76]], 4.6, 1.5, 2.5],
      [[[-3, -36], [-18, -40], [-26, -40]], 2.2, 0.9],
      [[[-4, -52], [10, -56], [18, -56]], 2.0, 0.9],
      [[[30, 0], [32, -20], [36, -40], [38, -56]], 3.8, 1.3, 2],
      [[[34, -28], [46, -32], [52, -32]], 1.8, 0.8],
    ],
    pads: [
      [-24, -40, 36, 8.5, 47],
      [16, -56, 32, 8, 48],
      [-5, -74, 38, 9.5, 49],
      [50, -32, 28, 7.5, 50],
      [38, -56, 30, 8.5, 51],
    ],
  },

  /** Ancient foreground pine: thick dragon-twisted trunk, sweeping gnarled boughs, layered shadow terraces. */
  gnarled: {
    limbs: [
      [[[-8, 0], [-14, -36], [4, -76], [-6, -118], [6, -158], [24, -196], [42, -214]], 25, 6.2, 12],
      [[[-4, -84], [-34, -92], [-64, -96], [-92, -92]], 8.5, 2.2],
      [[[-48, -94], [-60, -108], [-70, -112]], 4.0, 1.5],
      [[[1, -110], [36, -118], [76, -114], [112, -124], [142, -124]], 10.5, 2.4],
      [[[54, -116], [70, -104], [86, -102]], 4.5, 1.6],
      [[[96, -120], [110, -134], [122, -138]], 4.2, 1.5],
      [[[-1, -148], [-32, -158], [-64, -162], [-90, -170]], 8.8, 2.2],
      [[[-44, -160], [-36, -174], [-42, -180]], 4.0, 1.5],
      [[[18, -186], [48, -196], [80, -198], [104, -206]], 7.2, 2.0],
      [[[58, -196], [70, -210], [82, -214]], 3.8, 1.4],
      [[[32, -206], [16, -218], [8, -222]], 3.8, 1.5],
    ],
    pads: [
      [-92, -92, 68, 14, 52],
      [-68, -112, 58, 12, 53],
      [86, -102, 58, 12, 54],
      [142, -124, 84, 16, 55],
      [118, -138, 64, 13, 56],
      [-90, -170, 76, 15, 57],
      [-44, -180, 60, 13, 58],
      [104, -206, 72, 14, 59],
      [78, -214, 60, 12, 60],
      [42, -216, 68, 14, 61],
      [8, -222, 52, 12, 62],
    ],
  },
};

/** Pre-baked flattened tree paths (1 lit path + 1 shade path per tree instance). */
interface BakedTree {
  transform: string;
  litLimbShift: string;
  limbs: string;
  litPads: string;
  shadePads: string;
}

function bakeTree(kind: TreeKind, x: number, y: number, s: number, flip = false): BakedTree {
  const t = TREES[kind];
  const worldLit = x < MOON.x ? 1 : -1;
  const lit = flip ? -worldLit : worldLit;
  const limbs = t.limbs.map(([line, w0, w1, flare]) => taper(line, w0, w1, flare)).join("");
  const litPads = t.pads.map((p) => shadowCanopy(p, lit)).join("");
  const shadePads = t.pads.map((p) => shadowCore(p, lit)).join("");
  return {
    transform: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`,
    litLimbShift: `translate(${f1(lit * 1.8)} -1.1)`,
    limbs,
    litPads,
    shadePads,
  };
}

function FlatTree({ tree }: { tree: BakedTree }) {
  return (
    <g transform={tree.transform}>
      <path className="ms-tree-lit" transform={tree.litLimbShift} d={tree.limbs} />
      <path className="ms-tree-lit" d={tree.litPads} />
      <path className="ms-tree-shade" d={tree.limbs + tree.shadePads} />
    </g>
  );
}

/* Pre-computed static Vale paths (zero geometry work per render). */
const FAR_D = range(FAR);
const FAR2_D = range(FAR2);
const MID_LEFT_D = range(MID_LEFT);
const MID_RIGHT_D = range(MID_RIGHT);
const MID_MIRROR_D = mirrorRange(MID_LEFT, LAKE_Y) + mirrorRange(MID_RIGHT, LAKE_Y);
const CUN_D = cun(MID_LEFT, 7) + cun(MID_RIGHT, 19);
const GOLD_LEFT_D = curve(GOLD_LEFT);
const GOLD_RIGHT_D = curve(GOLD_RIGHT);
const SHORE_RIGHT_RIM_D = curve(SHORE_RIGHT_RIM, 0.16);
const ROCK_LEFT_RIM_D = curve(ROCK_LEFT_RIM, 0.16);

const TREE_FAR = bakeTree("pagoda", 1042, 406, 0.3);
const TREE_MID_1 = bakeTree("umbrella", 270, 364, 0.31);
const TREE_MID_2 = bakeTree("twin", 1192, 324, 0.34);
const TREE_ISLAND = bakeTree("saplings", 586, 691, 0.44);
const TREE_RIGHT_1 = bakeTree("juniper", 1520, 702, 0.66);
const TREE_RIGHT_2 = bakeTree("guest", 1334, 717, 0.8);
const TREE_LEFT_1 = bakeTree("windswept", 92, 564, 0.72);
const TREE_LEFT_2 = bakeTree("cliff", 346, 682, 0.84);
const TREE_LEFT_3 = bakeTree("gnarled", 158, 900, 1.48);

const Vale = memo(function Vale() {
  return (
    <div className="space-vale">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <clipPath id="ms-lake-clip">
            <rect x={0} y={LAKE_Y} width={1600} height={900 - LAKE_Y} />
          </clipPath>
          <linearGradient id="ms-horizon-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--ms-mist)", stopOpacity: 0 }} />
            <stop offset="0.58" style={{ stopColor: "var(--ms-mist)", stopOpacity: 0.55 }} />
            <stop offset="1" style={{ stopColor: "var(--ms-mist)", stopOpacity: 0 }} />
          </linearGradient>
          {/* Mist fades are baked directly into each range gradient to avoid 3 full-width clipPath passes. */}
          <linearGradient id="ms-ink-far" gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="560">
            <stop offset="0" style={{ stopColor: "var(--ms-far)" }} />
            <stop offset="0.38" style={{ stopColor: "var(--ms-far)" }} />
            <stop offset="0.86" style={{ stopColor: "var(--ms-mist)" }} />
            <stop offset="1" style={{ stopColor: "var(--ms-mist)" }} />
          </linearGradient>
          <linearGradient id="ms-ink-far2" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="620">
            <stop offset="0" style={{ stopColor: "var(--ms-far2)" }} />
            <stop offset="0.36" style={{ stopColor: "var(--ms-far2)" }} />
            <stop offset="0.86" style={{ stopColor: "var(--ms-mist)" }} />
            <stop offset="1" style={{ stopColor: "var(--ms-mist)" }} />
          </linearGradient>
          <linearGradient id="ms-ink-mid" gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="652">
            <stop offset="0" style={{ stopColor: "var(--ms-mid)" }} />
            <stop offset="0.58" style={{ stopColor: "var(--ms-mid-low)" }} />
            <stop offset="0.88" style={{ stopColor: "var(--ms-mist)" }} />
            <stop offset="1" style={{ stopColor: "var(--ms-mist)" }} />
          </linearGradient>
          <linearGradient id="ms-lake" gradientUnits="userSpaceOnUse" x1="0" y1={LAKE_Y} x2="0" y2="900">
            <stop offset="0" style={{ stopColor: "var(--ms-mist)" }} />
            <stop offset="0.28" style={{ stopColor: "var(--ms-water)" }} />
            <stop offset="1" style={{ stopColor: "var(--ms-water-deep)" }} />
          </linearGradient>
          <linearGradient id="ms-mirror-fade" gradientUnits="userSpaceOnUse" x1="0" y1={LAKE_Y} x2="0" y2="875">
            <stop offset="0" style={{ stopColor: "var(--ms-mid)", stopOpacity: 0.28 }} />
            <stop offset="0.65" style={{ stopColor: "var(--ms-mid)", stopOpacity: 0.14 }} />
            <stop offset="1" style={{ stopColor: "var(--ms-mid)", stopOpacity: 0 }} />
          </linearGradient>
          <radialGradient id="ms-moon-column" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="190" gradientTransform={`translate(${MOON.x} ${LAKE_Y + 62}) scale(1 1.45)`}>
            <stop offset="0" style={{ stopColor: "var(--ms-shine)", stopOpacity: 0.2 }} />
            <stop offset="0.52" style={{ stopColor: "var(--ms-shine)", stopOpacity: 0.07 }} />
            <stop offset="1" style={{ stopColor: "var(--ms-shine)", stopOpacity: 0 }} />
          </radialGradient>
          <linearGradient id="ms-gold-left" gradientUnits="userSpaceOnUse" x1="200" y1="380" x2="412" y2="494">
            <stop offset="0" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0 }} />
            <stop offset="0.34" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0.9 }} />
            <stop offset="0.75" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0.65 }} />
            <stop offset="1" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id="ms-gold-right" gradientUnits="userSpaceOnUse" x1="942" y1="530" x2="1142" y2="300">
            <stop offset="0" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0 }} />
            <stop offset="0.28" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0.65 }} />
            <stop offset="0.82" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0.92 }} />
            <stop offset="1" style={{ stopColor: "var(--ms-gold)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>

        <path className="ms-swirl" d={SWIRLS_D} />
        <path className="ms-spark" d={SPARKS_D} />

        <path fill="url(#ms-ink-far)" d={FAR_D} />
        <path fill="url(#ms-ink-far2)" d={FAR2_D} />
        <g className="ms-pine-far">
          <FlatTree tree={TREE_FAR} />
        </g>

        <path fill="url(#ms-ink-mid)" d={MID_LEFT_D} />
        <path fill="url(#ms-ink-mid)" d={MID_RIGHT_D} />
        <path className="ms-cun" d={CUN_D} />
        <path className="ms-gold-glow" stroke="url(#ms-gold-left)" d={GOLD_LEFT_D} />
        <path className="ms-gold-glow" stroke="url(#ms-gold-right)" d={GOLD_RIGHT_D} />
        <path className="ms-gold" stroke="url(#ms-gold-left)" d={GOLD_LEFT_D} />
        <path className="ms-gold" stroke="url(#ms-gold-right)" d={GOLD_RIGHT_D} />
        <g className="ms-pine">
          <FlatTree tree={TREE_MID_1} />
          <FlatTree tree={TREE_MID_2} />
        </g>
        <rect x={0} y={584} width={1600} height={96} fill="url(#ms-horizon-haze)" />

        <rect x={0} y={LAKE_Y} width={1600} height={900 - LAKE_Y} fill="url(#ms-lake)" />
        <g clipPath="url(#ms-lake-clip)">
          <path transform={`translate(0 ${LAKE_Y * 2}) scale(1 -1)`} fill="url(#ms-mirror-fade)" d={MID_MIRROR_D} />
        </g>
        <rect x={0} y={LAKE_Y} width={1600} height={900 - LAKE_Y} fill="url(#ms-moon-column)" />
        <path className="ms-ripple" d={LAKE_LINES_D} />
        <g className="ms-shine">
          {MOON_SHIMMER_BUCKETS.map((b) => (
            <path key={b.o} d={b.d} opacity={b.o} />
          ))}
        </g>

        <path className="ms-island" d={ISLAND} />
        <g className="ms-pine">
          <FlatTree tree={TREE_ISLAND} />
        </g>
        <Boat x={1010} y={792} s={1.25} />

        <path className="ms-near" d={SHORE_RIGHT} />
        <path className="ms-near-ledge" d={SHORE_RIGHT_LEDGE} />
        <path className="ms-rock-rim" d={SHORE_RIGHT_RIM_D} />
        <g className="ms-pine-near">
          <FlatTree tree={TREE_RIGHT_1} />
          <FlatTree tree={TREE_RIGHT_2} />
        </g>

        <path className="ms-near" d={ROCK_LEFT} />
        <path className="ms-near-ledge" d={ROCK_LEFT_LEDGE} />
        <path className="ms-rock-rim" d={ROCK_LEFT_RIM_D} />
        <g className="ms-pine-near">
          <FlatTree tree={TREE_LEFT_1} />
          <FlatTree tree={TREE_LEFT_2} />
          <FlatTree tree={TREE_LEFT_3} />
        </g>
      </svg>
    </div>
  );
});

/* ── Water ──
   The moon's path: rows of broken ripples under the moon, short and bright
   at the horizon, wider and fainter toward the shore. Seeded and bucketed into
   4 flat paths (instead of ~150 DOM rects). */

function rippleBuckets(): { o: string; d: string }[] {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const buckets = [
    { o: "0.90", d: "" },
    { o: "0.68", d: "" },
    { o: "0.48", d: "" },
    { o: "0.28", d: "" },
  ];
  const rows = 26;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const half = 10 + 88 * t;
    const y = (1 + t * 96).toFixed(1);
    const o = 1 - 0.75 * t;
    const bi = o >= 0.78 ? 0 : o >= 0.56 ? 1 : o >= 0.36 ? 2 : 3;
    let x = 100 - half + rand() * 6;
    while (x < 100 + half) {
      const w = 3 + rand() * (6 + 16 * t);
      if (rand() > 0.22) {
        const clamped = Math.min(w, 100 + half - x);
        buckets[bi].d += `M${x.toFixed(1)} ${y}h${clamped.toFixed(1)}`;
      }
      x += w + 1.5 + rand() * (2 + 6 * t);
    }
  }
  return buckets;
}
const RIPPLE_BUCKETS = rippleBuckets();

const Water = memo(function Water() {
  return (
    <div className="space-water">
      <svg className="space-glint" viewBox="0 0 200 100" preserveAspectRatio="none">
        {RIPPLE_BUCKETS.map((b) => (
          <path key={b.o} d={b.d} opacity={b.o} />
        ))}
      </svg>
    </div>
  );
});

/* ── Saturn ──
   Default Space planet: an oblate ringed gas giant (Saturn-inspired) in the
   bottom-left corner. Full 360° ring annuli sit behind the planet body (with
   Cassini & Encke divisions and planet umbra on the back-left ansa); the
   planet body overlays them with equatorial bands, ring shadow, and terminator;
   then the same rings re-paint clipped strictly to the planet's lower front
   hemisphere so there is zero equatorial seam and zero double alpha-blending. */

const SATURN_RX = 100;
const SATURN_RY = 91;
const RING_TILT = 0.3;

function annulus(rIn: number, rOut: number): string {
  const oy = (rOut * RING_TILT).toFixed(2);
  const iy = (rIn * RING_TILT).toFixed(2);
  return (
    `M${-rOut} 0A${rOut} ${oy} 0 1 0 ${rOut} 0A${rOut} ${oy} 0 1 0 ${-rOut} 0Z` +
    `M${-rIn} 0A${rIn} ${iy} 0 1 1 ${rIn} 0A${rIn} ${iy} 0 1 1 ${-rIn} 0Z`
  );
}

const SATURN_RINGS = [
  { d: annulus(120, 146), opacity: 0.16 }, // C ring (crepe)
  { d: annulus(148, 166), opacity: 0.42 }, // B ring inner
  { d: annulus(166, 186), opacity: 0.62 }, // B ring outer
  // Cassini Division gap: 186..196
  { d: annulus(196, 215), opacity: 0.40 }, // A ring inner
  // Encke Gap: 215..217.5
  { d: annulus(217.5, 228), opacity: 0.28 }, // A ring outer
] as const;

const SATURN_RINGLETS = [156, 174, 204] as const;

function SaturnRingSet() {
  return (
    <>
      {SATURN_RINGS.map((r, i) => (
        <path key={i} d={r.d} fill="url(#saturn-ring)" fillRule="evenodd" opacity={r.opacity} />
      ))}
      {SATURN_RINGLETS.map((rx) => (
        <ellipse
          key={rx}
          cx={0}
          cy={0}
          rx={rx}
          ry={Number((rx * RING_TILT).toFixed(2))}
          fill="none"
          stroke="url(#saturn-ring-hi)"
          strokeWidth={0.9}
          opacity={0.34}
        />
      ))}
    </>
  );
}

const Saturn = memo(function Saturn() {
  return (
    <div className="space-saturn">
      <svg viewBox="-250 -250 500 500" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="saturn-sphere" cx="68%" cy="24%" r="78%" fx="68%" fy="24%">
            <stop offset="0%" style={{ stopColor: "var(--saturn-hi)" }} />
            <stop offset="32%" style={{ stopColor: "var(--accent)" }} />
            <stop offset="68%" style={{ stopColor: "var(--saturn-mid)" }} />
            <stop offset="100%" style={{ stopColor: "var(--space-deep)" }} />
          </radialGradient>
          <radialGradient id="saturn-shade" cx="22%" cy="82%" r="72%">
            <stop offset="0%" style={{ stopColor: "var(--saturn-shadow)", stopOpacity: 0.72 }} />
            <stop offset="52%" style={{ stopColor: "var(--saturn-shadow)", stopOpacity: 0.24 }} />
            <stop offset="100%" style={{ stopColor: "var(--saturn-shadow)", stopOpacity: 0 }} />
          </radialGradient>
          <linearGradient id="saturn-ring" x1="86%" y1="14%" x2="14%" y2="86%">
            <stop offset="0%" style={{ stopColor: "var(--saturn-ring-lit)" }} />
            <stop offset="52%" style={{ stopColor: "var(--saturn-ring-mid)" }} />
            <stop offset="100%" style={{ stopColor: "var(--saturn-ring-dim)" }} />
          </linearGradient>
          <linearGradient id="saturn-ring-hi" x1="86%" y1="14%" x2="14%" y2="86%">
            <stop offset="0%" style={{ stopColor: "#ffffff", stopOpacity: 0.9 }} />
            <stop offset="60%" style={{ stopColor: "var(--saturn-ring-lit)", stopOpacity: 0.5 }} />
            <stop offset="100%" style={{ stopColor: "var(--saturn-ring-dim)", stopOpacity: 0.15 }} />
          </linearGradient>
          <linearGradient id="saturn-umbra" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" style={{ stopColor: "var(--saturn-shadow)", stopOpacity: 0.78 }} />
            <stop offset="65%" style={{ stopColor: "var(--saturn-shadow)", stopOpacity: 0.42 }} />
            <stop offset="100%" style={{ stopColor: "var(--saturn-shadow)", stopOpacity: 0 }} />
          </linearGradient>
          <clipPath id="saturn-body-clip">
            <ellipse cx={0} cy={0} rx={SATURN_RX} ry={SATURN_RY} />
          </clipPath>
          <clipPath id="saturn-front-clip">
            <path d={`M${-(SATURN_RX + 0.5)} 0A${SATURN_RX + 0.5} ${SATURN_RY + 0.5} 0 0 0 ${SATURN_RX + 0.5} 0Z`} />
          </clipPath>
          <clipPath id="saturn-back-ring-clip">
            <path d="M-235 0H0V-80H-235Z" />
          </clipPath>
        </defs>

        <g transform="rotate(-21)">
          {/* 1. Full 360° rings behind the planet (seamless across the equator) */}
          <SaturnRingSet />

          {/* Planet umbra cast onto the upper-left back ring */}
          <g clipPath="url(#saturn-back-ring-clip)">
            <path d={annulus(120, 228)} fill="url(#saturn-umbra)" fillRule="evenodd" />
          </g>

          {/* 2. Oblate planet body */}
          <g clipPath="url(#saturn-body-clip)">
            <ellipse cx={0} cy={0} rx={SATURN_RX} ry={SATURN_RY} fill="url(#saturn-sphere)" />

            {/* Subtle Saturn atmospheric bands parallel to the ring plane */}
            <rect x={-105} y={-92} width={210} height={26} fill="var(--saturn-shadow)" opacity={0.18} />
            <rect x={-105} y={-52} width={210} height={13} fill="var(--saturn-shadow)" opacity={0.11} />
            <rect x={-105} y={-20} width={210} height={26} fill="#ffffff" opacity={0.09} />
            <rect x={-105} y={14} width={210} height={15} fill="var(--saturn-shadow)" opacity={0.13} />
            <rect x={-105} y={44} width={210} height={12} fill="var(--saturn-shadow)" opacity={0.11} />
            <rect x={-105} y={66} width={210} height={28} fill="var(--saturn-shadow)" opacity={0.22} />

            {/* Soft ring shadow cast just below the front ring arc */}
            <path
              d="M-104 48A176 52.8 0 0 0 104 48L104 65A176 52.8 0 0 1 -104 65Z"
              fill="var(--saturn-shadow)"
              opacity={0.26}
            />

            {/* Volumetric night-side terminator + sunlit rim */}
            <ellipse cx={0} cy={0} rx={SATURN_RX} ry={SATURN_RY} fill="url(#saturn-shade)" />
            <ellipse
              cx={0}
              cy={0}
              rx={SATURN_RX - 1}
              ry={SATURN_RY - 1}
              fill="none"
              stroke="url(#saturn-ring-hi)"
              strokeWidth={1.6}
              opacity={0.35}
            />
          </g>

          {/* 3. Front ring arc painted strictly over the planet's lower front hemisphere */}
          <g clipPath="url(#saturn-front-clip)">
            <SaturnRingSet />
          </g>
        </g>
      </svg>
    </div>
  );
});

export default function SpaceScene() {
  const look = useLook();
  const palette = usePalette();
  const themeAccent = useThemeAccent();
  if (look !== "space") return null;
  const isDefault = palette === "default" || !themeAccent;
  if (!isDefault && palette !== "moonlit-spark" && palette !== "crimson") return null;
  return (
    <div className="space-scene" aria-hidden="true">
      {isDefault && <Saturn />}
      {!isDefault && palette === "moonlit-spark" && (
        <>
          <Clouds />
          <Vale />
        </>
      )}
      {!isDefault && palette === "crimson" && <Water />}
    </div>
  );
}
