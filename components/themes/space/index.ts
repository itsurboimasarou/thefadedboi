import { lazy } from "react";
import type { ThemeDef, ThemePalette } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";
import seleniaDark from "./preview-selenia-dark.webp";
import seleniaLight from "./preview-selenia-light.webp";
import moonlitSparkDark from "./preview-moonlit-spark-dark.webp";
import moonlitSparkLight from "./preview-moonlit-spark-light.webp";
import crimsonDark from "./preview-crimson-dark.webp";

const SpaceScene = lazy(() => import("./scene"));

const palettes: ThemePalette[] = [
  {
    key: "default",
    name: { en: "Default", vi: "Mặc định" },
    description: {
      en: "Deep blue starfield with a faint nebula and a Saturn-inspired planet in orbit.",
      vi: "Bầu trời sao xanh thẫm với tinh vân mờ và hành tinh lấy cảm hứng từ Sao Thổ.",
    },
    accent: {
      dark: { accent: "#8aa8ff", soft: "#c2d1ff", contrast: "#0a1236" },
      light: { accent: "#3150c4", soft: "#405fd2", contrast: "#ffffff" },
    },
  },
  {
    key: "selenia",
    name: { en: "Selenia", vi: "Selenia" },
    description: {
      en: "Rose and indigo twilight with a glowing white moon.",
      vi: "Hoàng hôn hồng chàm với vầng trăng trắng sáng.",
    },
    accent: {
      dark: { accent: "#ec66a4", soft: "#f5a3c7", contrast: "#24060f" },
      light: { accent: "#b3195f", soft: "#d82b7b", contrast: "#ffffff" },
    },
    preview: { dark: seleniaDark, light: seleniaLight },
  },
  {
    key: "moonlit-spark",
    name: { en: "Moonlit Spark", vi: "Ánh trăng lung linh" },
    description: {
      en: "Golden moonrise over ink-wash peaks, drifting clouds, and a quiet lake.",
      vi: "Trăng vàng trên núi thuỷ mặc, mây trôi và mặt hồ tĩnh lặng.",
    },
    accent: {
      dark: { accent: "#f2c65c", soft: "#f8dc9a", contrast: "#2a1c00" },
      light: { accent: "#8a6200", soft: "#986d12", contrast: "#ffffff" },
    },
    preview: { dark: moonlitSparkDark, light: moonlitSparkLight },
  },
  {
    key: "crimson",
    name: { en: "Crimson", vi: "Đỏ thẫm" },
    description: {
      en: "Pale moon in a crimson aura over dark shimmering water. Dark only.",
      vi: "Vầng trăng nhạt giữa hào quang đỏ thẫm trên mặt nước tối lấp lánh. Chỉ có giao diện tối.",
    },
    scheme: "dark",
    accent: {
      dark: { accent: "#ef4f5f", soft: "#f79aa4", contrast: "#2a0408" },
    },
    preview: { dark: crimsonDark },
  },
];

const space: ThemeDef = {
  id: "space",
  name: "Space",
  description: {
    en: "Default look: starfield, faint nebula, and celestial variants.",
    vi: "Kiểu mặc định: trường sao, tinh vân mờ và các biến thể bầu trời.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  accent: palettes[0].accent,
  palettes,
  stars: true,
  scene: SpaceScene,
};

export default space;
