import { CoreGlyph } from "@/components/ui/Icons";
import type { ThemeSky } from "@/lib/types";

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export const snowfall: ThemeSky = {
  rates: [
    { gapMin: 700, gapMax: 1500, maxLive: 12 },
    { gapMin: 360, gapMax: 900, maxLive: 22 },
    { gapMin: 160, gapMax: 420, maxLive: 40 },
    { gapMin: 60, gapMax: 170, maxLive: 70 },
  ],
  make: () => ({
    top: "-4%",
    left: `${rand(-2, 102).toFixed(1)}%`,
    ["--flake-size" as string]: `${rand(9, 22).toFixed(0)}px`,
    ["--flake-drift" as string]: `${rand(-14, 14).toFixed(1)}vw`,
    ["--flake-spin" as string]: `${rand(-220, 220).toFixed(0)}deg`,
    ["--flake-alpha" as string]: rand(0.45, 0.95).toFixed(2),
    ["--star-dur" as string]: `${rand(7, 14).toFixed(1)}s`,
  }),
  className: "star--flake",
  glyph: <CoreGlyph name="snowflake" weight="Filled" />,
  icon: "snowflake",
  ui: {
    en: {
      stars: "Snowflakes",
      aboutStars: "About snowflakes",
      starsTip: "Snow drifting down over the background while this theme is on. Off by default. Frequency sets how thick it falls, from Flurries to Snowstorm — the more flakes in the air, the more of the time the GPU spends redrawing, so Snowstorm costs the most. Nothing falls while the tab is in the background or while the home page is showing its video or photo. Off in Lite mode and when your system prefers reduced motion.",
      lockedByLite: "Disabled by Lite mode",
      rate: "Snowfall",
      rates: ["Flurries", "Light snow", "Snowfall", "Snowstorm"],
      cost: ["Snowflakes", "Lower the snowfall, or turn it off."],
    },
    vi: {
      stars: "Bông tuyết",
      aboutStars: "Về bông tuyết",
      starsTip: "Tuyết rơi lững lờ trên nền khi đang dùng chủ đề này. Mặc định tắt. Tần suất chỉnh độ dày của tuyết, từ Lất phất đến Bão tuyết — càng nhiều bông tuyết thì GPU càng phải vẽ lại nhiều, nên Bão tuyết tốn nhất. Không có gì rơi khi thẻ đang ở nền hoặc khi trang chủ đang hiển thị video hay ảnh nền. Tắt trong Chế độ Lite và khi hệ thống của bạn ưu tiên giảm chuyển động.",
      lockedByLite: "Bị tắt bởi Chế độ Lite",
      rate: "Mật độ tuyết",
      rates: ["Lất phất", "Tuyết nhẹ", "Tuyết rơi", "Bão tuyết"],
      cost: ["Bông tuyết", "Giảm mật độ tuyết, hoặc tắt."],
    },
  },
};
