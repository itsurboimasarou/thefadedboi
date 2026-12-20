import { lazy } from "react";
import type { ThemeDef } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";

const CyberSoundControls = lazy(() => import("./sound-controls"));

const cyber: ThemeDef = {
  id: "cyber",
  name: "Cyber",
  description: {
    en: "Windows 7–inspired Aero glass, sounds, and motion; turns solid in Basic mode.",
    vi: "Lấy cảm hứng từ Windows 7 với kính Aero, âm thanh và hiệu ứng; hoá đặc ở chế độ Cơ bản.",
  },
  backgroundCredit: {
    author: "Daniele",
    site: "frutigeraeroarchive.org",
    url: "https://frutigeraeroarchive.org",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  shape: "rounded",
  customBar: true,
  accent: {
    dark: { accent: "#82c8ff", soft: "#bee2ff", contrast: "#061e36" },
    light: { accent: "#1b74d1", soft: "#4ba0f2", contrast: "#ffffff" },
  },
  windowMotion: "aero",
  icons: {},
  lookControls: CyberSoundControls,
};

export default cyber;
