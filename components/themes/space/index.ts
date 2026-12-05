import type { ThemeDef, ThemePalette } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";
import seleniaDark from "./preview-selenia-dark.webp";
import seleniaLight from "./preview-selenia-light.webp";
import moonlitSparkDark from "./preview-moonlit-spark-dark.webp";
import moonlitSparkLight from "./preview-moonlit-spark-light.webp";
import crimsonDark from "./preview-crimson-dark.webp";
import SpaceScene from "./scene";

const palettes: ThemePalette[] = [
  {
    key: "default",
    name: { en: "Default", vi: "Mặc định" },
    accent: {
      dark: { accent: "#8aa8ff", soft: "#c2d1ff", contrast: "#0a1236" },
      light: { accent: "#3150c4", soft: "#405fd2", contrast: "#ffffff" },
    },
  },
  {
    key: "selenia",
    name: { en: "Selenia", vi: "Selenia" },
    accent: {
      dark: { accent: "#ec66a4", soft: "#f5a3c7", contrast: "#24060f" },
      light: { accent: "#b3195f", soft: "#d82b7b", contrast: "#ffffff" },
    },
    preview: { dark: seleniaDark, light: seleniaLight },
  },
  {
    key: "moonlit-spark",
    name: { en: "Moonlit Spark", vi: "Ánh trăng lung linh" },
    accent: {
      dark: { accent: "#f2c65c", soft: "#f8dc9a", contrast: "#2a1c00" },
      light: { accent: "#8a6200", soft: "#986d12", contrast: "#ffffff" },
    },
    preview: { dark: moonlitSparkDark, light: moonlitSparkLight },
  },
  {
    key: "crimson",
    name: { en: "Crimson", vi: "Đỏ thẫm" },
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
    en: "The default look: deep space with a starfield, a faint nebula and a planet in the accent color. Its variants are Default, Selenia, Moonlit Spark and Crimson.",
    vi: "Kiểu mặc định: không gian sâu với trường sao, tinh vân mờ và một hành tinh mang màu nhấn. Các biến thể: Mặc định, Selenia, Ánh trăng lung linh và Đỏ thẫm.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  accent: palettes[0].accent,
  palettes,
  stars: true,
  scene: SpaceScene,
};

export default space;
