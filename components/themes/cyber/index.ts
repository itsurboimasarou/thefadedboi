import type { ThemeDef } from "@/lib/types";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";
import { win7Icons } from "./win7-icons";
import CyberSoundControls from "./sound-controls";

const cyber: ThemeDef = {
  id: "cyber",
  name: "Cyber",
  description: {
    en: "Windows 7: Aero glass, the blue wallpaper, the Start orb and its icons. Windows zoom and tilt in and out the Aero way; with Animations at Basic the glass turns solid and nothing moves, like Windows 7 Basic.",
    vi: "Windows 7: kính Aero, hình nền xanh, nút Start tròn và bộ biểu tượng của nó. Cửa sổ phóng to và nghiêng kiểu Aero; khi Hiệu ứng ở mức Cơ bản, kính hoá đặc và mọi thứ đứng yên như Windows 7 Basic.",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  accent: {
    dark: { accent: "#82c8ff", soft: "#bee2ff", contrast: "#061e36" },
    light: { accent: "#1b74d1", soft: "#4ba0f2", contrast: "#ffffff" },
  },
  windowMotion: "aero",
  icons: { images: win7Icons },
  lookControls: CyberSoundControls,
};

export default cyber;
