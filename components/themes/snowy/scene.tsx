import { memo } from "react";

/* Playful, static Nordic-winter background for Snowy:
   rolling snowdrifts, geometric paper-cut pines, a cozy lit cabin,
   a tiny snowman, and a crisp crescent moon. All pre-computed flat SVG
   paths with zero masks/clipPaths/animations so GPU stays near 0%. */

const SPARKLES: [x: number, y: number, r: number][] = [
  [180, 120, 4.5], [340, 86, 3.2], [520, 160, 2.8], [710, 95, 4],
  [920, 148, 3], [1110, 88, 4.2], [1390, 195, 3.5], [1480, 110, 2.8],
  [260, 230, 2.4], [610, 240, 2.6], [1030, 225, 3], [1220, 250, 2.5],
];

const sparklePath = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const SPARKLES_D = SPARKLES.map(([x, y, r]) => sparklePath(x, y, r)).join("");

const DOTS: [x: number, y: number, r: number][] = [
  [120, 190, 2], [430, 130, 1.8], [640, 185, 1.6], [830, 120, 2.2],
  [990, 92, 1.6], [1160, 175, 2], [1460, 260, 1.8], [310, 310, 1.6],
  [760, 275, 1.8], [1320, 300, 1.7], [1540, 175, 2], [85, 290, 1.8],
];

/** Stylized 3-tier winter pine: returns [bodyPath, snowCapPath]. */
function pine(x: number, y: number, s: number): [string, string] {
  const tx = (dx: number) => (x + dx * s).toFixed(1);
  const ty = (dy: number) => (y + dy * s).toFixed(1);
  const body =
    `M${tx(0)} ${ty(-110)}L${tx(26)} ${ty(-62)}L${tx(12)} ${ty(-62)}L${tx(38)} ${ty(-24)}L${tx(18)} ${ty(-24)}L${tx(48)} ${ty(14)}L${tx(-48)} ${ty(14)}L${tx(-18)} ${ty(-24)}L${tx(-38)} ${ty(-24)}L${tx(-12)} ${ty(-62)}L${tx(-26)} ${ty(-62)}Z`;
  const cap =
    `M${tx(0)} ${ty(-110)}L${tx(14)} ${ty(-84)}Q${tx(6)} ${ty(-80)} ${tx(0)} ${ty(-85)}Q${tx(-6)} ${ty(-80)} ${tx(-14)} ${ty(-84)}Z` +
    `M${tx(21.1)} ${ty(-48.7)}L${tx(38)} ${ty(-24)}Q${tx(32)} ${ty(-24)} ${tx(26)} ${ty(-24.5)}Q${tx(24.5)} ${ty(-34)} ${tx(21.1)} ${ty(-48.7)}Z` +
    `M${tx(-21.1)} ${ty(-48.7)}L${tx(-38)} ${ty(-24)}Q${tx(-32)} ${ty(-24)} ${tx(-26)} ${ty(-24.5)}Q${tx(-24.5)} ${ty(-34)} ${tx(-21.1)} ${ty(-48.7)}Z`;
  return [body, cap];
}

const PINES_MID: [number, number, number][] = [
  [165, 650, 0.72], [235, 662, 0.52], [310, 678, 0.42],
  [1095, 652, 0.58], [1160, 642, 0.78], [1235, 658, 0.5],
];
const PINES_NEAR: [number, number, number][] = [
  [82, 756, 1.15], [186, 782, 0.82],
  [1435, 760, 1.05], [1530, 780, 0.88],
];

const midPines = PINES_MID.map(([x, y, s]) => pine(x, y, s));
const nearPines = PINES_NEAR.map(([x, y, s]) => pine(x, y, s));

const PINES_MID_BODY = midPines.map((p) => p[0]).join("");
const PINES_MID_CAP = midPines.map((p) => p[1]).join("");
const PINES_NEAR_BODY = nearPines.map((p) => p[0]).join("");
const PINES_NEAR_CAP = nearPines.map((p) => p[1]).join("");

/* Rolling snow hills */
const HILL_FAR = "M0 640C240 572 480 584 740 628C1010 674 1280 568 1600 612V900H0Z";
const HILL_MID = "M0 706C280 658 560 726 860 692C1140 660 1370 676 1600 720V900H0Z";
const HILL_NEAR = "M0 784C310 742 620 818 960 794C1240 774 1440 752 1600 788V900H0Z";
const HILL_NEAR_RIM = "M0 784C310 742 620 818 960 794C1240 774 1440 752 1600 788";

/* Crescent moon in upper right */
const MOON_D = "M1288 118A46 46 0 1 0 1344 186A36 36 0 1 1 1288 118Z";

const SnowyScene = memo(function SnowyScene() {
  return (
    <div className="snowy-scene" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sn-far" x1="0" y1="560" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--sn-hill-far)" }} />
            <stop offset="1" style={{ stopColor: "var(--sn-hill-far-low)" }} />
          </linearGradient>
          <linearGradient id="sn-mid" x1="0" y1="650" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--sn-hill-mid)" }} />
            <stop offset="1" style={{ stopColor: "var(--sn-hill-mid-low)" }} />
          </linearGradient>
          <linearGradient id="sn-near" x1="0" y1="740" x2="0" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--sn-hill-near)" }} />
            <stop offset="1" style={{ stopColor: "var(--sn-hill-near-low)" }} />
          </linearGradient>
        </defs>

        {/* Crescent moon & playful sky sparkles */}
        <path className="sn-moon" d={MOON_D} />
        <path className="sn-sparkle" d={SPARKLES_D} />
        <g className="sn-dot">
          {DOTS.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
        </g>

        {/* Far snowdrift */}
        <path fill="url(#sn-far)" d={HILL_FAR} />

        {/* Mid-ground Nordic pines + cozy snow cabin */}
        <path className="sn-pine-mid" d={PINES_MID_BODY} />
        <path className="sn-snow-cap" d={PINES_MID_CAP} />

        <g transform="translate(1284 654)">
          {/* Chimney + gentle curling puff */}
          <rect className="sn-cabin" x={20} y={-44} width={9} height={20} rx={1.5} />
          <circle className="sn-puff" cx={27} cy={-53} r={5} />
          <circle className="sn-puff" cx={35} cy={-64} r={7} opacity={0.68} />
          <circle className="sn-puff" cx={46} cy={-76} r={9} opacity={0.42} />
          {/* Cabin walls & snowy pitched roof */}
          <rect className="sn-cabin" x={-26} y={-22} width={56} height={34} rx={2} />
          <path className="sn-roof" d="M-36-20L2-48L40-20L34-15L2-39L-30-15Z" />
          <path className="sn-snow-cap" d="M-36-20L2-48L40-20C32-23 18-32 2-41C-14-32-28-23-36-20Z" />
          {/* Warm amber windows */}
          <rect className="sn-window" x={-16} y={-11} width={12} height={12} rx={2} />
          <rect className="sn-window" x={8} y={-11} width={12} height={12} rx={2} />
        </g>

        {/* Mid snowdrift */}
        <path fill="url(#sn-mid)" d={HILL_MID} />

        {/* Foreground pines */}
        <path className="sn-pine-near" d={PINES_NEAR_BODY} />
        <path className="sn-snow-cap" d={PINES_NEAR_CAP} />

        {/* Near snowdrift + subtle moonlit rim */}
        <path fill="url(#sn-near)" d={HILL_NEAR} />
        <path className="sn-hill-rim" d={HILL_NEAR_RIM} />

        {/* Playful little snowman on the right foreground drift */}
        <g transform="translate(1322 778)">
          <ellipse className="sn-shadow" cx={0} cy={14} rx={22} ry={5} />
          <circle className="sn-snowman" cx={0} cy={2} r={16} />
          <circle className="sn-snowman" cx={0} cy={-18} r={11} />
          {/* Tiny scarf */}
          <rect className="sn-scarf" x={-10} y={-10} width={20} height={4.5} rx={2.2} />
          <path className="sn-scarf" d="M4-7L11 3L6 5L1-6Z" />
          {/* Eyes & carrot nose */}
          <circle className="sn-coal" cx={-4} cy={-20} r={1.4} />
          <circle className="sn-coal" cx={3.5} cy={-20} r={1.4} />
          <path className="sn-carrot" d="M0-17L10-15.5L0-14Z" />
        </g>
      </svg>
    </div>
  );
});

export default SnowyScene;
