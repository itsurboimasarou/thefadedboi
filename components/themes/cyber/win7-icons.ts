import type { ThemeIconArt } from "@/lib/types";
import ddores2013 from "./icons/ddores_2013.png";
import ddores2013Sm from "./icons/ddores_2013-sm.png";
import ddores2014 from "./icons/ddores_2014.png";
import ddores2014Sm from "./icons/ddores_2014-sm.png";
import ddores2067 from "./icons/ddores_2067.png";
import ddores2067Sm from "./icons/ddores_2067-sm.png";
import ddores2068 from "./icons/ddores_2068.png";
import ddores2068Sm from "./icons/ddores_2068-sm.png";
import ddores2109 from "./icons/ddores_2109.png";
import ddores2109Sm from "./icons/ddores_2109-sm.png";
import ddores2143 from "./icons/ddores_2143.png";
import ddores2143Sm from "./icons/ddores_2143-sm.png";
import ddores2207 from "./icons/ddores_2207.png";
import ddores2207Sm from "./icons/ddores_2207-sm.png";
import ddores2210 from "./icons/ddores_2210.png";
import ddores2210Sm from "./icons/ddores_2210-sm.png";
import ddores2212 from "./icons/ddores_2212.png";
import ddores2212Sm from "./icons/ddores_2212-sm.png";
import ddores2241 from "./icons/ddores_2241.png";
import ddores2241Sm from "./icons/ddores_2241-sm.png";
import ddores2376 from "./icons/ddores_2376.png";
import ddores2376Sm from "./icons/ddores_2376-sm.png";
import ddores2521 from "./icons/ddores_2521.png";
import ddores2521Sm from "./icons/ddores_2521-sm.png";
import ddores2553 from "./icons/ddores_2553.png";
import ddores2553Sm from "./icons/ddores_2553-sm.png";
import imageres1002 from "./icons/imageres_1002.png";
import imageres1002Sm from "./icons/imageres_1002-sm.png";
import imageres1003 from "./icons/imageres_1003.png";
import imageres1003Sm from "./icons/imageres_1003-sm.png";
import imageres1004 from "./icons/imageres_1004.png";
import imageres1004Sm from "./icons/imageres_1004-sm.png";
import imageres1005 from "./icons/imageres_1005.png";
import imageres1005Sm from "./icons/imageres_1005-sm.png";
import imageres101 from "./icons/imageres_101.png";
import imageres101Sm from "./icons/imageres_101-sm.png";
import imageres1024 from "./icons/imageres_1024.png";
import imageres1024Sm from "./icons/imageres_1024-sm.png";
import imageres1029 from "./icons/imageres_1029.png";
import imageres1029Sm from "./icons/imageres_1029-sm.png";
import imageres109 from "./icons/imageres_109.png";
import imageres109Sm from "./icons/imageres_109-sm.png";
import imageres114 from "./icons/imageres_114.png";
import imageres114Sm from "./icons/imageres_114-sm.png";
import imageres133 from "./icons/imageres_133.png";
import imageres133Sm from "./icons/imageres_133-sm.png";
import imageres144 from "./icons/imageres_144.png";
import imageres144Sm from "./icons/imageres_144-sm.png";
import imageres148 from "./icons/imageres_148.png";
import imageres148Sm from "./icons/imageres_148-sm.png";
import imageres15 from "./icons/imageres_15.png";
import imageres15Sm from "./icons/imageres_15-sm.png";
import imageres151 from "./icons/imageres_151.png";
import imageres151Sm from "./icons/imageres_151-sm.png";
import imageres197 from "./icons/imageres_197.png";
import imageres197Sm from "./icons/imageres_197-sm.png";
import imageres21 from "./icons/imageres_21.png";
import imageres21Sm from "./icons/imageres_21-sm.png";
import imageres25 from "./icons/imageres_25.png";
import imageres25Sm from "./icons/imageres_25-sm.png";
import imageres34 from "./icons/imageres_34.png";
import imageres34Sm from "./icons/imageres_34-sm.png";
import imageres70 from "./icons/imageres_70.png";
import imageres70Sm from "./icons/imageres_70-sm.png";
import imageres71 from "./icons/imageres_71.png";
import imageres71Sm from "./icons/imageres_71-sm.png";
import imageres81 from "./icons/imageres_81.png";
import imageres81Sm from "./icons/imageres_81-sm.png";
import imageres90 from "./icons/imageres_90.png";
import imageres90Sm from "./icons/imageres_90-sm.png";

const srcOf = (asset: string | { src: string }): string => (typeof asset === "string" ? asset : asset.src);
const art = (big: string | { src: string }, small: string | { src: string }): ThemeIconArt => ({
  large: srcOf(big),
  small: srcOf(small),
});

/** Windows 7 icons (imageres, ddores), 96px from the 256px frame and the 32px frame as drawn. */
export const win7Icons: Record<string, ThemeIconArt> = {
  home: art(ddores2376, ddores2376Sm),
  user: art(imageres1029, imageres1029Sm),
  portfolio: art(imageres1024, imageres1024Sm),
  trophy: art(imageres1024, imageres1024Sm),
  image: art(imageres1003, imageres1003Sm),
  imageMountain: art(imageres71, imageres71Sm),
  music: art(imageres1004, imageres1004Sm),
  devices: art(imageres109, imageres109Sm),
  devices3: art(ddores2207, ddores2207Sm),
  collection: art(ddores2241, ddores2241Sm),
  wallBrush: art(imageres197, imageres197Sm),
  gear: art(imageres114, imageres114Sm),
  about: art(imageres81, imageres81Sm),
  globe: art(imageres25, imageres25Sm),
  blog: art(imageres1002, imageres1002Sm),
  notebook: art(imageres1002, imageres1002Sm),
  camera: art(ddores2553, ddores2553Sm),
  phone: art(ddores2067, ddores2067Sm),
  laptop: art(ddores2068, ddores2068Sm),
  display: art(ddores2109, ddores2109Sm),
  chip: art(imageres34, imageres34Sm),
  memory: art(imageres34, imageres34Sm),
  motherboard: art(imageres34, imageres34Sm),
  gpu: art(imageres34, imageres34Sm),
  storage: art(ddores2521, ddores2521Sm),
  battery: art(ddores2143, ddores2143Sm),
  keyboard: art(ddores2210, ddores2210Sm),
  mouse: art(ddores2212, ddores2212Sm),
  headphones: art(ddores2013, ddores2013Sm),
  microphone: art(ddores2014, ddores2014Sm),
  colorSwatch: art(imageres70, imageres70Sm),
  colorFilter: art(imageres151, imageres151Sm),
  gradient: art(imageres21, imageres21Sm),
  layers: art(imageres148, imageres148Sm),
  media: art(imageres1005, imageres1005Sm),
  shirt: art(imageres101, imageres101Sm),
  box: art(imageres15, imageres15Sm),
  playDotted: art(imageres133, imageres133Sm),
  clock: art(imageres144, imageres144Sm),
  pen: art(imageres90, imageres90Sm),
  briefcase: art(imageres1024, imageres1024Sm),
  album: art(imageres1003, imageres1003Sm),
  reel: art(imageres1005, imageres1005Sm),
};
