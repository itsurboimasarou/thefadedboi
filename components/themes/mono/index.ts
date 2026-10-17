import type { ThemeDef } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";

const mono: ThemeDef = {
  id: "mono",
  name: "The Bit Block",
  description: {
    en: "1-bit pixels: black and white, square and dithered.",
    vi: "Điểm ảnh 1-bit: đen trắng, vuông vức và dither.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  shape: "rounded",
  accent: {
    dark: { accent: "#ffffff", soft: "#d0d0d0", contrast: "#000000" },
    light: { accent: "#000000", soft: "#333333", contrast: "#ffffff" },
  },
};

export default mono;
