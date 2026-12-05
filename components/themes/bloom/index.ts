import type { ThemeDef } from "@/lib/types";
import { iconMotion } from "@/lib/icon-motion";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";
import { sakuraPetals } from "./petals";
import BloomScene from "./scene";
import { mingcuteIcons } from "./icons";

const bloom: ThemeDef = {
  id: "bloom",
  name: "Bloom",
  description: {
    en: "Cherry blossoms on warm washi paper by day, quiet yozakura by night — Allo paired with Noto Serif.",
    vi: "Hoa anh đào trên giấy washi ấm áp ban ngày, yozakura êm dịu ban đêm — Allo kết hợp Noto Serif.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  shape: "pill",
  sky: sakuraPetals,
  scene: BloomScene,
  icons: { weight: "Regular", glyphs: mingcuteIcons, motion: iconMotion },
  accent: {
    dark: { accent: "#f2a4bc", soft: "#f8c5d6", contrast: "#240e17" },
    light: { accent: "#c75274", soft: "#da6d8d", contrast: "#ffffff" },
  },
};

export default bloom;
