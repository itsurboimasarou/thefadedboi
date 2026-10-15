import type { ThemeDef } from "@/lib/types";
import previewDark from "./preview-dark.webp";

const hollow: ThemeDef = {
  id: "hollow",
  name: "Night of Hollow",
  description: {
    en: "Pumpkin glow, cobwebs and the odd ghost. Dark only.",
    vi: "Ánh bí ngô, mạng nhện và vài hồn ma. Chỉ có giao diện tối.",
  },
  preview: { dark: previewDark, light: previewDark },
  backdrop: true,
  scheme: "dark",
  season: { from: [10, 1], to: [11, 2] },
  icons: () => import("./icon-map").then((m) => m.default),
  accent: {
    dark: { accent: "#ff7a1a", soft: "#ffb347", contrast: "#1b0b02" },
    light: { accent: "#ff7a1a", soft: "#ffb347", contrast: "#1b0b02" },
  },
};

export default hollow;
