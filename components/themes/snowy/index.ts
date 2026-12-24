import { lazy } from "react";
import type { ThemeDef } from "@/lib/types";
import { sameMotion } from "@/lib/icon-motion";
import previewDark from "./preview-dark.webp";
import previewLight from "./preview-light.webp";
import { snowfall } from "./snowfall";

const SnowyXmas = lazy(() => import("./xmas"));
const XmasControls = lazy(() => import("./xmas").then((m) => ({ default: m.XmasControls })));

const snowy: ThemeDef = {
  id: "snowy",
  name: "Snowy",
  description: {
    en: "The Tsaritsa's winter: ice blue, frost and falling snow.",
    vi: "Mùa đông của Nữ Hoàng Băng Giá: xanh băng, sương giá và tuyết rơi.",
  },
  backgroundCredit: {
    author: "Gonjetso Chinyama",
    site: "vecteezy.com",
    url: "https://www.vecteezy.com/members/design265",
  },
  preview: { dark: previewDark, light: previewLight },
  backdrop: true,
  season: { from: [12, 1], to: [1, 6] },
  sky: snowfall,
  scene: SnowyXmas,
  themeControls: XmasControls,
  icons: { swap: { startrail: "snowflake" }, motion: sameMotion("swing", ["snowflake"]) },
  accent: {
    dark: { accent: "#9cd6ff", soft: "#d4eeff", contrast: "#071a33" },
    light: { accent: "#266ab2", soft: "#3477c0", contrast: "#ffffff" },
  },
};

export default snowy;
