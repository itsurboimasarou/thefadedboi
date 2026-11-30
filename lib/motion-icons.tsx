import { forwardRef, useImperativeHandle, useState } from "react";
import { MotionIcon, type AnimationType } from "motion-icons-react";
import "motion-icons-react/style.css";
import type { ThemeIcon, ThemeIconHandle } from "./types";

export function motionIcon(name: string, animation: AnimationType = "wiggle"): ThemeIcon {
  const Glyph = forwardRef<ThemeIconHandle, { size?: number | string; className?: string }>(({ size }, ref) => {
    const [playing, setPlaying] = useState(false);
    useImperativeHandle(ref, () => ({
      startAnimation: () => setPlaying(true),
      stopAnimation: () => setPlaying(false),
    }), []);
    return (
      <MotionIcon
        name={name}
        size={typeof size === "number" ? size : 24}
        animation={playing ? animation : "none"}
        trigger="always"
        aria-label=""
      />
    );
  });
  Glyph.displayName = `MotionIcon(${name})`;
  return Glyph;
}

export const motionIconNames: Record<string, [string, AnimationType]> = {
  home: ["House", "wiggle"],
  user: ["User", "bounce"],
  contacts: ["Mail", "wiggle"],
  mail: ["Mail", "wiggle"],
  portfolio: ["Briefcase", "wiggle"],
  briefcase: ["Briefcase", "wiggle"],
  image: ["Image", "wiggle"],
  imageMountain: ["Image", "wiggle"],
  camera: ["Camera", "tada"],
  collection: ["GalleryHorizontal", "nudge"],
  devices: ["MonitorSmartphone", "wiggle"],
  display: ["Monitor", "wiggle"],
  phone: ["Smartphone", "shake"],
  laptop: ["Laptop", "wiggle"],
  chip: ["Cpu", "pulse"],
  gpu: ["Cpu", "pulse"],
  memory: ["MemoryStick", "pulse"],
  motherboard: ["CircuitBoard", "pulse"],
  storage: ["HardDrive", "pulse"],
  os: ["Terminal", "wiggle"],
  keyboard: ["Keyboard", "wiggle"],
  mouse: ["Mouse", "wiggle"],
  headphones: ["Headphones", "bounce"],
  microphone: ["Mic", "pulse"],
  gear: ["Settings", "spin"],
  moon: ["Moon", "swing"],
  sun: ["Sun", "spin"],
  themeAuto: ["SunMoon", "swing"],
  theme: ["SlidersHorizontal", "wiggle"],
  shapes: ["Shapes", "tada"],
  search: ["Search", "wiggle"],
  music: ["Music", "bounce"],
  album: ["Disc3", "spin"],
  play: ["Play", "pop"],
  playOnce: ["Play", "pop"],
  playDotted: ["CirclePlay", "pop"],
  pause: ["Pause", "pop"],
  skipBack: ["SkipBack", "nudge"],
  skipForward: ["SkipForward", "nudge"],
  repeat: ["Repeat", "spin"],
  repeatOne: ["Repeat1", "spin"],
  shuffle: ["Shuffle", "wiggle"],
  media: ["Clapperboard", "wiggle"],
  film: ["Clapperboard", "wiggle"],
  reel: ["Video", "wiggle"],
  volumeHigh: ["Volume2", "pulse"],
  volumeMute: ["VolumeX", "shake"],
  close: ["X", "rubber"],
  check: ["Check", "success"],
  chevronDown: ["ChevronDown", "nudge"],
  chevronLeft: ["ChevronLeft", "nudge"],
  chevronRight: ["ChevronRight", "nudge"],
  expand: ["Expand", "pulse"],
  fullscreen: ["Expand", "pulse"],
  shrink: ["Shrink", "pulse"],
  exitFullscreen: ["Shrink", "pulse"],
  layers: ["Layers", "bounce"],
  globe: ["Globe", "spin"],
  heart: ["Heart", "heartbeat"],
  startrail: ["Star", "tada"],
  spark: ["Sparkles", "tada"],
  bubble: ["Sparkles", "tada"],
  paintbrush: ["Paintbrush", "wiggle"],
  wallBrush: ["SprayCan", "shake"],
  colorSwatch: ["Palette", "wiggle"],
  gradient: ["Blend", "pulse"],
  rainbow: ["Rainbow", "tada"],
  colorFilter: ["Eye", "pulse"],
  pen: ["Pencil", "wiggle"],
  notebook: ["NotebookPen", "wiggle"],
  blog: ["BookOpen", "wiggle"],
  clock: ["Clock", "spin"],
  calendar: ["Calendar", "swing"],
  battery: ["BatteryFull", "pulse"],
  bolt: ["Zap", "flip"],
  leaf: ["Leaf", "swing"],
  droplet: ["Droplet", "bounce"],
  lampOn: ["Lightbulb", "pulse"],
  info: ["Info", "tada"],
  infoFilled: ["Info", "tada"],
  caution: ["TriangleAlert", "shake"],
  circleArrow: ["RotateCcw", "spin"],
  share: ["Share", "nudge"],
  download: ["Download", "bounce"],
  list: ["List", "nudge"],
  sort: ["ArrowUpDown", "bounce"],
  filter: ["Filter", "wiggle"],
  bars: ["Menu", "wiggle"],
  borderAll: ["LayoutGrid", "pulse"],
  target: ["Target", "ping"],
  trophy: ["Trophy", "tada"],
  tag: ["Tag", "swing"],
  pin: ["MapPin", "bounce"],
  thumbtack: ["Pin", "bounce"],
  route: ["Route", "nudge"],
  box: ["Box", "wiggle"],
  slash: ["Ban", "shake"],
  slashCircle: ["Ban", "shake"],
  cursorTrail: ["MousePointer", "nudge"],
  "brand:Telegram": ["Send", "nudge"],
  "brand:Email": ["Mail", "wiggle"],
};

export function motionIconSet(overrides: Record<string, [string, AnimationType]> = {}): Record<string, ThemeIcon> {
  const names = { ...motionIconNames, ...overrides };
  return Object.fromEntries(Object.entries(names).map(([key, [name, animation]]) => [key, motionIcon(name, animation)]));
}
