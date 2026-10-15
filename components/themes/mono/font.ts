import { Handjet } from "next/font/google";

export const handjet = Handjet({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["ELGR", "ELSH"],
  display: "swap",
  variable: "--font-handjet",
  preload: false,
});
