import type { ThemeDef } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";

const fluont: ThemeDef = {
  id: "fluont",
  name: "Fluont",
  description: {
    en: "The default look: Fluent design mixed with neon.",
    vi: "Kiểu mặc định: thiết kế Fluent hoà cùng neon.",
  },
  preview: { dark: previewDark, light: previewLight },
};

export default fluont;
