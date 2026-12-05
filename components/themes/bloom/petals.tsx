import type { ThemeSky } from "@/lib/types";

const rand = (min: number, max: number) => min + Math.random() * (max - min);

const PetalGlyph = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12.4 2.4C15.9 4.5 18.8 8.3 18.4 13.1C18.1 16.9 15.6 19.9 12.2 21.4C11.9 20.1 11.4 19.4 10.8 19.4C10.2 19.4 9.7 20.1 9.4 21.4C6.4 19.6 4.7 16.4 5.2 12.5C5.7 8.1 8.6 4.5 12.4 2.4Z"
    />
  </svg>
);

export const sakuraPetals: ThemeSky = {
  rates: [
    { gapMin: 900, gapMax: 1800, maxLive: 10 },
    { gapMin: 480, gapMax: 1050, maxLive: 18 },
    { gapMin: 220, gapMax: 540, maxLive: 32 },
    { gapMin: 90, gapMax: 240, maxLive: 54 },
  ],
  make: () => ({
    top: "-5%",
    left: `${rand(-4, 104).toFixed(1)}%`,
    ["--petal-size" as string]: `${rand(10, 19).toFixed(0)}px`,
    ["--petal-drift" as string]: `${rand(-22, 12).toFixed(1)}vw`,
    ["--petal-spin" as string]: `${rand(-260, 260).toFixed(0)}deg`,
    ["--petal-alpha" as string]: rand(0.5, 0.92).toFixed(2),
    ["--star-dur" as string]: `${rand(8, 15).toFixed(1)}s`,
  }),
  className: "star--petal",
  glyph: PetalGlyph,
  icon: "sparkles",
  ui: {
    en: {
      stars: "Sakura petals",
      aboutStars: "About sakura petals",
      starsTip: "Cherry-blossom petals drifting across the sky while Bloom is on. Off by default. Frequency controls how many petals float at once. Pauses in background tabs, over Home media, in Lite mode, and with reduced motion.",
      lockedByLite: "Disabled by Lite mode",
      rate: "Petal breeze",
      rates: ["Still", "Gentle", "Breeze", "Flurry"],
      cost: ["Sakura petals", "Lower the petal breeze, or turn it off."],
    },
    vi: {
      stars: "Cánh hoa anh đào",
      aboutStars: "Về cánh hoa anh đào",
      starsTip: "Cánh hoa anh đào bay lững lờ trên nền khi dùng chủ đề Bloom. Mặc định tắt. Tần suất chỉnh số cánh hoa rơi cùng lúc. Tự dừng khi chuyển tab, khi có ảnh/video Trang chủ, trong Chế độ Lite hoặc giảm chuyển động.",
      lockedByLite: "Bị tắt bởi Chế độ Lite",
      rate: "Gió hoa",
      rates: ["Êm dịu", "Nhẹ nhàng", "Gió xuân", "Mưa hoa"],
      cost: ["Cánh hoa anh đào", "Giảm gió hoa, hoặc tắt."],
    },
  },
};
