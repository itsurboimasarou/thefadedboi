export const W = 1600;
export const H = 900;
const TAU = Math.PI * 2;

export const K_LIGHT = 0.7;

export const base = (x: number) => 300 + 0.17 * x + 90 * Math.sin((x / W) * TAU * 0.85 - 0.4);
export const spread = (x: number, ph: number) => 34 + 120 * (0.5 + 0.5 * Math.sin((x / W) * TAU * 1.3 + ph));

export interface FlowLine {
  t: number;
  y: (x: number) => number;
}

export const BUNDLES = { a: [6, 1.2, 16], b: [5, 2.6, 24] } as const;

export function bundle(key: keyof typeof BUNDLES): FlowLine[] {
  const [n, ph, wob] = BUNDLES[key];
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1) - 0.5;
    return { t, y: (x: number) => base(x) + spread(x, ph) * t + wob * Math.sin((x / (640 + 70 * i)) * TAU + i * 0.9 + ph) };
  });
}

export const dotAlpha = (t: number) => Math.min(1, 0.92 - Math.abs(t) * 0.6);
