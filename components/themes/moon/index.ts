import type { ThemeDef } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";

const moon: ThemeDef = {
  id: "moon",
  name: "Moon",
  description: {
    en: "Columbina's night: an indigo sky, rose accents and a moon in the corner.",
    vi: "Đêm của Columbina: trời chàm, sắc hồng và vầng trăng nơi góc màn hình.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  accent: {
    dark: { accent: "#ec66a4", soft: "#f5a3c7", contrast: "#24060f" },
    light: { accent: "#b3195f", soft: "#d82b7b", contrast: "#ffffff" },
  },
};

export default moon;
