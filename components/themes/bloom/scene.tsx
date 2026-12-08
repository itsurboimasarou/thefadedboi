import { memo } from "react";
import { useLook } from "@/lib/look";

const f1 = (n: number) => n.toFixed(1);

function blossom(cx: number, cy: number, r: number, rotDeg: number): string {
  let d = "";
  const base = (rotDeg * Math.PI) / 180;
  for (let i = 0; i < 5; i++) {
    const a = base + (i * Math.PI * 2) / 5;
    const al = a - 0.42;
    const ar = a + 0.42;
    const tipL = a - 0.14;
    const tipR = a + 0.14;
    const px = (ang: number, rad: number) => f1(cx + Math.cos(ang) * rad);
    const py = (ang: number, rad: number) => f1(cy + Math.sin(ang) * rad);
    d +=
      `M${f1(cx)} ${f1(cy)}` +
      `C${px(al, r * 0.55)} ${py(al, r * 0.55)} ${px(al, r * 0.96)} ${py(al, r * 0.96)} ${px(tipL, r)} ${py(tipL, r)}` +
      `L${px(a, r * 0.84)} ${py(a, r * 0.84)}` +
      `L${px(tipR, r)} ${py(tipR, r)}` +
      `C${px(ar, r * 0.96)} ${py(ar, r * 0.96)} ${px(ar, r * 0.55)} ${py(ar, r * 0.55)} ${f1(cx)} ${f1(cy)}Z`;
  }
  return d;
}

function petal(x: number, y: number, s: number, deg: number): string {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const sn = Math.sin(rad);
  const pt = (lx: number, ly: number) => `${f1(x + (lx * c - ly * sn) * s)} ${f1(y + (lx * sn + ly * c) * s)}`;
  return `M${pt(0, -1)}C${pt(0.75, -0.55)} ${pt(0.85, 0.45)} ${pt(0.18, 0.95)}L${pt(0, 0.72)}L${pt(-0.18, 0.95)}C${pt(-0.85, 0.45)} ${pt(-0.75, -0.55)} ${pt(0, -1)}Z`;
}

const HILL_BACK = "M0 704C290 648 560 668 870 712C1160 752 1380 658 1600 688V900H0Z";
const HILL_FRONT = "M0 786C340 740 680 806 1020 778C1280 756 1460 762 1600 792V900H0Z";

type Seg = readonly [x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number];

function at(s: Seg, t: number): [number, number] {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  const x = u2 * u * s[0] + 3 * u2 * t * s[2] + 3 * u * t2 * s[4] + t2 * t * s[6];
  const y = u2 * u * s[1] + 3 * u2 * t * s[3] + 3 * u * t2 * s[5] + t2 * t * s[7];
  return [x, y];
}

function dir(s: Seg, t: number): [number, number] {
  const u = 1 - t;
  const dx = 3 * u * u * (s[2] - s[0]) + 6 * u * t * (s[4] - s[2]) + 3 * t * t * (s[6] - s[4]);
  const dy = 3 * u * u * (s[3] - s[1]) + 6 * u * t * (s[5] - s[3]) + 3 * t * t * (s[7] - s[5]);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

function fork(parent: Seg, t: number, lead: number, x2: number, y2: number, x3: number, y3: number): Seg {
  const [x0, y0] = at(parent, t);
  const [tx, ty] = dir(parent, t);
  return [x0, y0, x0 + tx * lead, y0 + ty * lead, x2, y2, x3, y3];
}

const segD = (s: Seg) =>
  `M${f1(s[0])} ${f1(s[1])}C${f1(s[2])} ${f1(s[3])} ${f1(s[4])} ${f1(s[5])} ${f1(s[6])} ${f1(s[7])}`;

const chainD = (segs: readonly Seg[]) =>
  segs.reduce(
    (d, s, i) =>
      i === 0
        ? segD(s)
        : `${d}C${f1(s[2])} ${f1(s[3])} ${f1(s[4])} ${f1(s[5])} ${f1(s[6])} ${f1(s[7])}`,
    ""
  );

const TOP_1: Seg = [1620, 40, 1510, 52, 1408, 82, 1312, 126];
const TOP_2: Seg = [1312, 126, 1230, 163, 1150, 178, 1068, 174];
const TOP_TWIG_R = fork(TOP_1, 0.28, 30, 1492, 116, 1438, 156);
const TOP_TWIG_MID_DN = fork(TOP_1, 0.58, 36, 1384, 132, 1296, 186);
const TOP_TWIG_MID_UP = fork(TOP_1, 0.82, 18, 1296, 82, 1214, 64);
const TOP_TWIG_L_DN = fork(TOP_2, 0.42, 34, 1168, 194, 1106, 218);

const TOP_TRUNK_D = chainD([TOP_1, TOP_2]);
const TOP_TWIGS_D = [TOP_TWIG_R, TOP_TWIG_MID_DN, TOP_TWIG_MID_UP, TOP_TWIG_L_DN].map(segD).join("");

const LOW_1: Seg = [-20, 826, 74, 804, 162, 778, 256, 762];
const LOW_2: Seg = [256, 762, 322, 750, 388, 746, 448, 756];
const LOW_TWIG_UP = fork(LOW_1, 0.52, 36, 174, 738, 240, 712);
const LOW_TWIG_DN = fork(LOW_1, 0.88, 32, 290, 792, 352, 808);

const LOW_TRUNK_D = chainD([LOW_1, LOW_2]);
const LOW_TWIGS_D = [LOW_TWIG_UP, LOW_TWIG_DN].map(segD).join("");

type BlossomSpec = [cx: number, cy: number, r: number, rotDeg: number, shade: 0 | 1];
const on = (seg: Seg, t: number, r: number, rotDeg: number, shade: 0 | 1): BlossomSpec => {
  const [x, y] = at(seg, t);
  return [x, y, r, rotDeg, shade];
};

const BLOSSOMS: BlossomSpec[] = [
  on(TOP_1, 0.14, 27, 12, 1),
  on(TOP_1, 0.52, 25, -15, 0),
  on(TOP_1, 0.98, 26, 8, 1),
  on(TOP_2, 0.36, 23, -20, 0),
  on(TOP_2, 0.68, 20, 18, 1),
  on(TOP_2, 0.98, 15, 10, 1),
  on(TOP_TWIG_R, 0.56, 21, 38, 0),
  on(TOP_TWIG_R, 0.97, 18, -8, 1),
  on(TOP_TWIG_MID_DN, 0.46, 22, 24, 1),
  on(TOP_TWIG_MID_DN, 0.97, 18, 42, 0),
  on(TOP_TWIG_MID_UP, 0.62, 20, -12, 0),
  on(TOP_TWIG_MID_UP, 0.97, 16, 30, 1),
  on(TOP_TWIG_L_DN, 0.97, 17, 26, 0),
  on(LOW_1, 0.24, 25, 16, 1),
  on(LOW_1, 0.50, 22, -22, 0),
  on(LOW_1, 0.84, 23, 10, 1),
  on(LOW_2, 0.34, 19, 44, 0),
  on(LOW_2, 0.68, 17, -26, 1),
  on(LOW_2, 0.98, 14, -10, 0),
  on(LOW_TWIG_UP, 0.50, 19, 32, 1),
  on(LOW_TWIG_UP, 0.96, 16, -14, 0),
  on(LOW_TWIG_DN, 0.96, 16, 22, 0),
];

const BLOSSOMS_SOFT_D = BLOSSOMS.filter((b) => b[4] === 0).map(([x, y, r, deg]) => blossom(x, y, r, deg)).join("");
const BLOSSOMS_DEEP_D = BLOSSOMS.filter((b) => b[4] === 1).map(([x, y, r, deg]) => blossom(x, y, r, deg)).join("");

const STAMENS = BLOSSOMS.map(([cx, cy, r]) => ({ cx: Number(f1(cx)), cy: Number(f1(cy)), r: Number(Math.max(2.2, r * 0.16).toFixed(1)) }));

const DRIFT_PETALS: [number, number, number, number][] = [
  [1018, 234, 9, -28], [946, 296, 7.5, 42], [1186, 286, 8, -54],
  [1362, 248, 8.5, 18], [1488, 264, 7, -16], [858, 212, 6.5, 64],
  [524, 738, 8.5, 24], [618, 784, 7.5, -36], [712, 816, 8, 52],
  [412, 836, 9, -18], [268, 842, 8.5, 34], [1142, 826, 8, -44],
  [1296, 812, 9, 28], [1428, 838, 7.5, -22],
];
const DRIFT_PETALS_D = DRIFT_PETALS.map(([x, y, s, deg]) => petal(x, y, s, deg)).join("");

const BloomScene = memo(function BloomScene() {
  const look = useLook();
  if (look !== "bloom") return null;

  return (
    <div className="bloom-scene" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="bl-hill-back" x1="0" y1="640" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--bl-hill-back)" }} />
            <stop offset="1" style={{ stopColor: "var(--bl-hill-back-low)" }} />
          </linearGradient>
          <linearGradient id="bl-hill-front" x1="0" y1="740" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--bl-hill-front)" }} />
            <stop offset="1" style={{ stopColor: "var(--bl-hill-front-low)" }} />
          </linearGradient>
        </defs>

        <circle className="bl-orb" cx={310} cy={220} r={108} />

        <path fill="url(#bl-hill-back)" d={HILL_BACK} />
        <path fill="url(#bl-hill-front)" d={HILL_FRONT} />

        <path className="bl-branch bl-branch--twig" d={TOP_TWIGS_D} />
        <path className="bl-branch" d={TOP_TRUNK_D} />
        <path className="bl-branch bl-branch--fg bl-branch--fg-twig" d={LOW_TWIGS_D} />
        <path className="bl-branch bl-branch--fg" d={LOW_TRUNK_D} />

        <path className="bl-petal-deep" d={BLOSSOMS_DEEP_D} />
        <path className="bl-petal-soft" d={BLOSSOMS_SOFT_D} />
        <g className="bl-stamen">
          {STAMENS.map((s, i) => <circle key={i} cx={s.cx} cy={s.cy} r={s.r} />)}
        </g>

        <path className="bl-drift" d={DRIFT_PETALS_D} />
      </svg>
    </div>
  );
});

export default BloomScene;
