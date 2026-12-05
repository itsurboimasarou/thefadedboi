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

const TOP_BRANCH_D =
  "M1620 42C1510 54 1408 82 1312 126C1232 162 1152 178 1068 174" +
  "M1432 74C1388 118 1344 156 1288 188" +
  "M1336 116C1302 92 1264 74 1218 68" +
  "M1214 158C1182 184 1148 206 1106 218" +
  "M1526 62C1498 104 1462 138 1424 166";

const LOW_BRANCH_D =
  "M-20 826C74 804 162 778 256 762C322 750 388 746 448 756" +
  "M118 790C156 756 196 728 242 712" +
  "M228 766C266 786 306 802 350 808";

const BLOSSOMS: [number, number, number, number, 0 | 1][] = [
  [1548, 66, 28, 12, 1], [1484, 96, 22, 38, 0], [1436, 70, 26, -15, 0],
  [1406, 124, 24, 24, 1], [1358, 148, 20, -28, 0], [1316, 122, 27, 8, 1],
  [1288, 184, 18, 42, 0], [1252, 82, 21, -12, 0], [1214, 72, 16, 30, 1],
  [1224, 152, 25, -20, 0], [1166, 174, 21, 18, 1], [1114, 172, 17, -34, 0],
  [1128, 212, 16, 26, 0], [1072, 176, 14, 10, 1], [1462, 148, 19, -8, 0],
  [46, 808, 26, 16, 1], [112, 788, 23, -22, 0], [168, 754, 20, 32, 1],
  [234, 718, 17, -14, 0], [218, 768, 24, 10, 0], [282, 756, 19, 44, 1],
  [338, 752, 16, -26, 0], [344, 806, 15, 22, 0], [434, 756, 14, -10, 1],
];

const BLOSSOMS_SOFT_D = BLOSSOMS.filter((b) => b[4] === 0).map(([x, y, r, deg]) => blossom(x, y, r, deg)).join("");
const BLOSSOMS_DEEP_D = BLOSSOMS.filter((b) => b[4] === 1).map(([x, y, r, deg]) => blossom(x, y, r, deg)).join("");

const STAMENS = BLOSSOMS.map(([cx, cy, r]) => ({ cx, cy, r: Math.max(2.2, r * 0.16) }));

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

        <path className="bl-branch" d={TOP_BRANCH_D} />
        <path className="bl-branch bl-branch--fg" d={LOW_BRANCH_D} />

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
