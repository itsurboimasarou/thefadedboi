import { lazy } from "react";
import type { ThemeDef } from "@/lib/types";
import { iconMotion } from "@/lib/icon-motion";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";

const ElegantFlow = lazy(() => import("./flow"));
const FlowControls = lazy(() => import("./flow").then((m) => ({ default: m.FlowControls })));
const FlowPreview = lazy(() => import("./flow").then((m) => ({ default: m.FlowPreview })));

const elegant: ThemeDef = {
  id: "elegant",
  name: "Elegant",
  description: {
    en: "Black and white for the evening: fine lines and unhurried motion.",
    vi: "Đen trắng dạ tiệc: nét mảnh và chuyển động thong thả.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  shape: "rounded",
  accent: {
    dark: { accent: "#f1eee8", soft: "#c9c5bc", contrast: "#0b0b0b" },
    light: { accent: "#121212", soft: "#3a3936", contrast: "#f7f6f2" },
  },
  icons: { weight: "Regular", motion: iconMotion },
  scene: ElegantFlow,
  backdropControls: FlowControls,
  backdropPreview: FlowPreview,
};

export default elegant;
