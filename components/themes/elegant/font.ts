import { Epilogue, Space_Mono } from "next/font/google";

export const spaceMono = Space_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-space-mono",
  preload: false,
});

export const epilogue = Epilogue({
  subsets: ["latin", "latin-ext", "vietnamese"],
  display: "swap",
  variable: "--font-epilogue",
  preload: false,
});
