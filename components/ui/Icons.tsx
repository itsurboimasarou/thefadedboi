import { createElement, type CSSProperties, type ReactElement } from "react";
import { useLookTheme } from "@/lib/look";
import { useHoverMotion } from "@/lib/functions/useHoverMotion";
import type { ThemeIconGlyph } from "@/lib/types";
import {
  AlbumFilled, AlbumRegular, BorderAllFilled, BorderAllRegular, BorderTopBottomFilled, BorderTopBottomRegular,
  ArrowRepeat1Filled, ArrowRepeat1Regular, ArrowRepeatAllFilled, ArrowRepeatAllRegular, ArrowShuffleFilled, ArrowShuffleRegular,
  ArrowCounterclockwiseFilled, ArrowCounterclockwiseRegular, ArrowDownLeftFilled,
  ArrowDownLeftRegular, ArrowDownRightFilled, ArrowDownRightRegular, ArrowDownloadFilled,
  ArrowDownloadRegular, ArrowMaximizeFilled, ArrowMaximizeRegular, ArrowMinimizeFilled,
  ArrowMinimizeRegular, ArrowRoutingFilled, ArrowRoutingRegular, ArrowSortFilled, ArrowSortRegular,
  Battery10Filled, Battery10Regular, BlurFilled, BlurRegular, CubeFilled, CubeRegular,
  BriefcaseFilled, BriefcaseRegular, BubbleMultipleFilled, BubbleMultipleRegular, CalendarLtrFilled,
  CalendarLtrRegular, CameraFilled, CameraRegular, ChevronDownFilled, ChevronDownRegular,
  CheckmarkFilled, CheckmarkRegular, CloverFilled, CloverRegular, ChevronLeftFilled, ChevronLeftRegular, ChevronRightFilled, ChevronRightRegular, CircleOffFilled,
  CircleOffRegular, ClockFilled, ClockRegular, CollectionsFilled, CollectionsRegular, ColorFilled,
  ColorRegular, CursorClickFilled, CursorClickRegular, CursorFilled, CursorRegular, DarkThemeFilled,
  BoardFilled, BoardRegular, DarkThemeRegular, DesktopFilled, DesktopRegular, DeveloperBoardFilled,
  DeveloperBoardLightningFilled, DeveloperBoardLightningRegular, DeveloperBoardRegular,
  DismissFilled, DismissRegular, DocumentTextFilled, DocumentTextRegular, DropFilled, DropRegular,
  FilmstripFilled, FilmstripRegular, FilterFilled, FilterRegular, FlashFilled, FlashOffFilled, FlashOffRegular, FlashRegular,
  FoodCakeFilled, FoodCakeRegular, FullScreenMaximizeFilled, FullScreenMaximizeRegular,
  FullScreenMinimizeFilled, FullScreenMinimizeRegular, GiftFilled, GiftRegular, GlobeFilled, GlobeRegular, HardDriveFilled,
  HardDriveRegular, HeadphonesFilled, HeadphonesRegular, HeartFilled, HeartRegular, HomeFilled,
  HomeRegular, ImageFilled, ImageRegular, InfoFilled, InfoRegular, KeyboardFilled, KeyboardRegular,
  LaptopFilled, LaptopRegular, LayerFilled, LayerRegular, LeafOneFilled, LeafOneRegular,
  LightbulbFilled, LightbulbRegular, LocationFilled, LocationRegular, MailFilled, MailRegular,
  MicFilled, MicRegular, MoviesAndTvFilled, MoviesAndTvRegular, MusicNote2Filled, MusicNote2Regular,
  NextFilled, NextFrameFilled, NextFrameRegular, NextRegular, NotebookFilled, NotebookRegular, PaintBrushFilled, PaintBrushRegular,
  PaintBrushSparkleFilled, PaintBrushSparkleRegular, PaintBucketBrushFilled, PaintBucketBrushRegular, PanelBottomFilled, PanelBottomRegular, PanelLeftFilled, PanelLeftRegular,
  PanelRightFilled, PanelRightRegular, PauseFilled, PauseRegular, PenFilled, PenRegular, PersonFilled,
  PersonRegular, PhoneDesktopFilled, PhoneDesktopRegular, PhoneFilled, PhoneLaptopFilled, PhoneLaptopRegular,
  PhoneRegular, PhotoFilterFilled, PhotoFilterRegular, PinFilled, PinRegular, PlayCircleHintFilled,
  PlayCircleHintRegular, PlayFilled, PlayRegular, PreviousFilled, PreviousRegular, ProhibitedFilled,
  ProhibitedRegular, PuzzlePieceFilled, PuzzlePieceRegular, RamFilled, RamRegular, ScalesFilled,
  ScalesRegular, SearchRegular, SettingsFilled, SettingsRegular, ShapesFilled, ShapesRegular,
  ShareFilled, ShareRegular, ShirtFilled, ShirtRegular, SparkleFilled, SparkleRegular,
  Speaker2Filled, Speaker2Regular, SpeakerMuteFilled, SpeakerMuteRegular, StarEmphasisFilled,
  StarEmphasisRegular, TagFilled, TagRegular, TargetFilled, TargetRegular, TextBulletListFilled,
  TextBulletListRegular, TrophyFilled, TrophyRegular, VideoClipFilled, VideoClipRegular,
  WallpaperFilled, WallpaperRegular, WebAssetFilled, WebAssetRegular, WarningFilled, WarningRegular, WeatherMoonFilled, WeatherSnowflakeFilled, WeatherSnowflakeRegular,
  WeatherMoonRegular, WeatherSunnyFilled, WeatherSunnyRegular, WindowFilled, WindowRegular,
  type FluentIcon,
} from "@fluentui/react-icons";
import { brandPaths, type BrandName } from "@/lib/brand-paths";

export type IconWeight = "Filled" | "Regular";

const flipY = (Glyph: FluentIcon): FluentIcon => (props) => <Glyph {...props} style={{ scale: "1 -1" }} />;

const fluent: Record<string, FluentIcon | [FluentIcon, FluentIcon]> = {
  check: [CheckmarkRegular, CheckmarkFilled],
  phone: [PhoneRegular, PhoneFilled],
  laptop: [LaptopRegular, LaptopFilled],
  gear: [SettingsRegular, SettingsFilled],
  camera: [CameraRegular, CameraFilled],
  user: [PersonRegular, PersonFilled],
  spark: [SparkleRegular, SparkleFilled],
  pen: [PenRegular, PenFilled],
  info: [InfoRegular, InfoFilled],
  infoFilled: InfoFilled,
  mail: [MailRegular, MailFilled],
  share: [ShareRegular, ShareFilled],
  briefcase: [BriefcaseRegular, BriefcaseFilled],
  notebook: [NotebookRegular, NotebookFilled],
  route: [ArrowRoutingRegular, ArrowRoutingFilled],
  image: [ImageRegular, ImageFilled],
  imageMountain: [WallpaperRegular, WallpaperFilled],
  blog: [DocumentTextRegular, DocumentTextFilled],
  trophy: [TrophyRegular, TrophyFilled],
  download: [ArrowDownloadRegular, ArrowDownloadFilled],
  display: [DesktopRegular, DesktopFilled],
  chip: [DeveloperBoardRegular, DeveloperBoardFilled],
  memory: [RamRegular, RamFilled],
  motherboard: [BoardRegular, BoardFilled],
  gpu: [DeveloperBoardLightningRegular, DeveloperBoardLightningFilled],
  battery: [Battery10Regular, Battery10Filled],
  os: [WindowRegular, WindowFilled],
  weight: [ScalesRegular, ScalesFilled],
  storage: [HardDriveRegular, HardDriveFilled],
  tag: [TagRegular, TagFilled],
  keyboard: [KeyboardRegular, KeyboardFilled],
  mouse: [CursorClickRegular, CursorClickFilled],
  headphones: [HeadphonesRegular, HeadphonesFilled],
  microphone: [MicRegular, MicFilled],
  heart: [HeartRegular, HeartFilled],
  cake: [FoodCakeRegular, FoodCakeFilled],
  target: [TargetRegular, TargetFilled],
  pin: [LocationRegular, LocationFilled],
  sun: [WeatherSunnyRegular, WeatherSunnyFilled],
  slash: [ProhibitedRegular, ProhibitedFilled],
  moon: [WeatherMoonRegular, WeatherMoonFilled],
  snowflake: [WeatherSnowflakeRegular, WeatherSnowflakeFilled],
  gift: [GiftRegular, GiftFilled],
  home: [HomeRegular, HomeFilled],
  contacts: [MailRegular, MailFilled],
  portfolio: [BriefcaseRegular, BriefcaseFilled],
  devices: [PhoneDesktopRegular, PhoneDesktopFilled],
  devices3: [PhoneLaptopRegular, PhoneLaptopFilled],
  colorSwatch: [ColorRegular, ColorFilled],
  shapes: [ShapesRegular, ShapesFilled],
  bars: [WebAssetRegular, WebAssetFilled],
  borderAll: [BorderAllRegular, BorderAllFilled],
  barSpacing: [BorderTopBottomRegular, BorderTopBottomFilled],
  bubble: [BubbleMultipleRegular, BubbleMultipleFilled],
  playDotted: [PlayCircleHintRegular, PlayCircleHintFilled],
  colorFilter: [PhotoFilterRegular, PhotoFilterFilled],
  component: [PuzzlePieceRegular, PuzzlePieceFilled],
  clover: CloverRegular,
  cloverFilled: CloverFilled,
  componentFilled: PuzzlePieceFilled,
  slashCircle: [CircleOffRegular, CircleOffFilled],
  thumbtack: [PinRegular, PinFilled],
  dockTop: [flipY(PanelBottomRegular), flipY(PanelBottomFilled)],
  dockBottom: [PanelBottomRegular, PanelBottomFilled],
  dockLeft: [PanelLeftRegular, PanelLeftFilled],
  dockRight: [PanelRightRegular, PanelRightFilled],
  star4: [SparkleRegular, SparkleFilled],
  startrail: [StarEmphasisRegular, StarEmphasisFilled],
  star4Filled: SparkleFilled,
  themeAuto: [DarkThemeRegular, DarkThemeFilled],
  leaf: [LeafOneRegular, LeafOneFilled],
  bolt: [FlashRegular, FlashFilled],
  boltOff: [FlashOffRegular, FlashOffFilled],
  caution: [WarningRegular, WarningFilled],
  droplet: [DropRegular, DropFilled],
  cursorTrail: [CursorRegular, CursorFilled],
  clock: [ClockRegular, ClockFilled],
  gradient: [BlurRegular, BlurFilled],
  media: [VideoClipRegular, VideoClipFilled],
  arrowDownRight: [ArrowDownRightRegular, ArrowDownRightFilled],
  arrowDownLeft: [ArrowDownLeftRegular, ArrowDownLeftFilled],
  theme: [PaintBucketBrushRegular, PaintBucketBrushFilled],
  paintbrush: [PaintBrushRegular, PaintBrushFilled],
  wallBrush: [PaintBrushSparkleRegular, PaintBrushSparkleFilled],
  chevronDown: [ChevronDownRegular, ChevronDownFilled],
  chevronLeft: [ChevronLeftRegular, ChevronLeftFilled],
  chevronRight: [ChevronRightRegular, ChevronRightFilled],
  circleArrow: [ArrowCounterclockwiseRegular, ArrowCounterclockwiseFilled],
  close: [DismissRegular, DismissFilled],
  layers: [LayerRegular, LayerFilled],
  globe: [GlobeRegular, GlobeFilled],
  music: [MusicNote2Regular, MusicNote2Filled],
  shrink: [ArrowMinimizeRegular, ArrowMinimizeFilled],
  expand: [ArrowMaximizeRegular, ArrowMaximizeFilled],
  fullscreen: [FullScreenMaximizeRegular, FullScreenMaximizeFilled],
  exitFullscreen: [FullScreenMinimizeRegular, FullScreenMinimizeFilled],
  film: [FilmstripRegular, FilmstripFilled],
  play: [PlayRegular, PlayFilled],
  pause: [PauseRegular, PauseFilled],
  skipBack: [PreviousRegular, PreviousFilled],
  skipForward: [NextRegular, NextFilled],
  repeat: [ArrowRepeatAllRegular, ArrowRepeatAllFilled],
  repeatOne: [ArrowRepeat1Regular, ArrowRepeat1Filled],
  shuffle: [ArrowShuffleRegular, ArrowShuffleFilled],
  list: [TextBulletListRegular, TextBulletListFilled],
  sort: [ArrowSortRegular, ArrowSortFilled],
  search: SearchRegular,
  filter: [FilterRegular, FilterFilled],
  calendar: [CalendarLtrRegular, CalendarLtrFilled],
  playOnce: [NextFrameRegular, NextFrameFilled],
  volumeHigh: [Speaker2Regular, Speaker2Filled],
  collection: [CollectionsRegular, CollectionsFilled],
  box: [CubeRegular, CubeFilled],
  album: [AlbumRegular, AlbumFilled],
  reel: [MoviesAndTvRegular, MoviesAndTvFilled],
  lampOn: LightbulbFilled,
  lampSlash: LightbulbRegular,
  volumeMute: [SpeakerMuteRegular, SpeakerMuteFilled],
  shirt: [ShirtRegular, ShirtFilled],
};

const p = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const custom: Record<string, ReactElement> = {
  ghost: <svg {...p} stroke="none" fill="currentColor" fillRule="evenodd"><path d="M3.6 10.4a8.4 8.4 0 0 1 16.8 0v9.5a2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0 2.1 2.1 0 0 1-4.2 0ZM8.3 10a1.35 1.8 0 1 0 2.7 0 1.35 1.8 0 1 0-2.7 0ZM13 10a1.35 1.8 0 1 0 2.7 0 1.35 1.8 0 1 0-2.7 0ZM11 14a1 1.4 0 1 0 2 0 1 1.4 0 1 0-2 0Z" /></svg>,
  dot: <svg {...p} fill="currentColor"><circle cx="12" cy="12" r="3.5" /></svg>,
  shapeRounded: <svg {...p} fill="currentColor"><rect x="2.5" y="7" width="19" height="10" rx="3" /></svg>,
  shapePill: <svg {...p} fill="currentColor"><rect x="2.5" y="7" width="19" height="10" rx="5" /></svg>,
  triangles: <svg {...p} fill="currentColor"><path d="M7.5 5.5 12 13H3Z" /><path d="M16.5 5.5 21 13h-9Z" /><path d="M12 14.5l4.5 6h-9Z" /></svg>,
  triangle: <svg {...p} fill="currentColor" strokeWidth={2}><path d="M12 5 20 18.5H4Z" /></svg>,
  rhombus: <svg {...p} fill="currentColor" strokeWidth={2}><path d="M9 6.5h11.5L15 17.5H3.5Z" /></svg>,
  diamond: <svg {...p} fill="currentColor" strokeWidth={2}><path d="M12 3.5 18.5 12 12 20.5 5.5 12Z" /></svg>,
  luminated: <svg {...p} fill="currentColor" strokeWidth={1.6}><path d="M12 2 13.53 8.3 17.8 6.2 15.7 10.47 22 12 15.7 13.53 17.8 17.8 13.53 15.7 12 22 10.47 15.7 6.2 17.8 8.3 13.53 2 12 8.3 10.47 6.2 6.2 10.47 8.3Z" /></svg>,
  rainbow: <svg {...p} viewBox="0 -2 24 24"><path d="M3 17a9 9 0 0 1 18 0" /><path d="M6.5 17a5.5 5.5 0 0 1 11 0" /><path d="M10 17a2 2 0 0 1 4 0" /></svg>,
  dualBlock: <svg {...p} fill="currentColor"><rect x="2.5" y="7" width="6.5" height="10" rx="3" /><rect x="12" y="7" width="9.5" height="10" rx="3" /></svg>,
  power: <svg {...p} strokeWidth={2}><path d="M12 3v8" /><path d="M6.6 6.6a8 8 0 1 0 10.8 0" /></svg>,
};

const brand = { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
export const brandMark = (name: BrandName) => (
  <svg {...brand} fillRule="evenodd"><path d={brandPaths[name]} /></svg>
);

const osMarks: Record<string, ReactElement> = {
  osIos: brandMark("ios"),
  osApple: brandMark("apple"),
  osAndroid: brandMark("android"),
  osChrome: brandMark("chrome"),
  osGoogle: brandMark("google"),
  osLinux: brandMark("linux"),
  osUbuntu: brandMark("ubuntu"),
  osFedora: brandMark("fedora"),
  osDebian: brandMark("debian"),
  osArch: brandMark("arch"),
  osKali: brandMark("kali"),
  osMint: brandMark("mint"),
  osManjaro: brandMark("manjaro"),
  osSuse: brandMark("suse"),
  osPop: brandMark("pop"),
  osGentoo: brandMark("gentoo"),
  osNixos: brandMark("nixos"),
  osElementary: brandMark("elementary"),
  osZorin: brandMark("zorin"),
  osSteam: brandMark("steam"),
  osWindows: brandMark("windows"),
};

const osMap: ReadonlyArray<readonly [RegExp, string]> = [
  [/ipados|macos|mac os|os x/, "osApple"],
  [/\bios\b|iphone os/, "osIos"],
  [/windows/, "osWindows"],
  [/android/, "osAndroid"],
  [/chrome ?os|chromium ?os/, "osChrome"],
  [/googlebook/, "osGoogle"],
  [/ubuntu/, "osUbuntu"],
  [/fedora/, "osFedora"],
  [/debian/, "osDebian"],
  [/\barch\b/, "osArch"],
  [/kali/, "osKali"],
  [/mint/, "osMint"],
  [/manjaro/, "osManjaro"],
  [/suse/, "osSuse"],
  [/pop!?_os/, "osPop"],
  [/gentoo/, "osGentoo"],
  [/nixos/, "osNixos"],
  [/elementary/, "osElementary"],
  [/zorin/, "osZorin"],
  [/steam ?os/, "osSteam"],
  [/linux/, "osLinux"],
];

export function osIconFor(value: string): string {
  const v = value.toLowerCase();
  const hit = osMap.find(([re]) => re.test(v));
  return hit ? hit[1] : "os";
}

const specMap: ReadonlyArray<readonly [string, string]> = [
  ["motherboard", "motherboard"], ["mainboard", "motherboard"], ["mobo", "motherboard"],
  ["display", "display"], ["screen", "display"],
  ["chip", "chip"], ["cpu", "chip"], ["processor", "chip"], ["soc", "chip"], ["apu", "chip"],
  ["memory", "memory"], ["ram", "memory"],
  ["camera", "camera"],
  ["battery", "battery"],
  ["gpu", "gpu"], ["graphics", "gpu"], ["video", "gpu"],
  ["os", "os"], ["software", "os"],
  ["weight", "weight"],
  ["storage", "storage"],
  ["model", "tag"],
];

export function specIconFor(label: string, value?: string): string {
  const l = label.toLowerCase();
  const hit = specMap.find(([k]) => l.includes(k));
  const name = hit ? hit[1] : "dot";
  return name === "os" && value ? osIconFor(value) : name;
}

function renderGlyph(def: ThemeIconGlyph): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={def.viewBox} fill="currentColor" aria-hidden="true">
      {def.elements.map((el, i) => {
        const props: Record<string, string | number> = {};
        for (const [k, v] of Object.entries(el.attributes)) {
          const rk = k === "fill-rule" ? "fillRule" : k === "clip-rule" ? "clipRule" : k === "stroke-width" ? "strokeWidth" : k === "stroke-linecap" ? "strokeLinecap" : k === "stroke-linejoin" ? "strokeLinejoin" : k;
          props[rk] = v;
        }
        return createElement(el.tag, { key: i, ...props });
      })}
    </svg>
  );
}

interface IconProps {
  name: string;
  size?: number | string;
  className?: string;
  weight?: IconWeight;
  plain?: boolean;
}
export default function Icon({ name, size = 20, className = "", weight, plain }: IconProps) {
  const themed = useLookTheme().icons;
  const fallbackName = name === "about" ? "info" : name;
  const motion = themed?.motion?.[name] ?? themed?.motion?.[fallbackName];
  const ref = useHoverMotion<HTMLSpanElement>(motion);
  const glyph = themed?.swap?.[name] ?? themed?.swap?.[fallbackName] ?? fallbackName;
  const entry = fluent[glyph];
  const themedGlyph = themed?.glyphs?.[glyph];
  const art = plain ? undefined : themed?.images?.[name];
  let svg: ReactElement;
  if (art) {
    const small = typeof size === "number" && size <= 18;
    svg = <img src={small ? art.small : art.large} alt="" aria-hidden="true" draggable={false} decoding="async" />;
  } else if (themedGlyph) {
    const def = Array.isArray(themedGlyph)
      ? themedGlyph[(weight ?? themed?.weight) === "Filled" ? 1 : 0]
      : (themedGlyph as ThemeIconGlyph);
    svg = renderGlyph(def);
  } else if (entry) {
    const Glyph = Array.isArray(entry) ? entry[(themed?.weight ?? weight) === "Regular" ? 0 : 1] : entry;
    svg = <Glyph aria-hidden="true" />;
  } else {
    svg = custom[glyph] ?? osMarks[glyph] ?? custom.dot;
  }
  return (
    <span ref={ref} className={`icn ${className}`} data-icon={name} data-motion={motion} style={{ width: size, height: size, "--icn-size": typeof size === "number" ? `${size}px` : size } as CSSProperties}>
      {svg}
    </span>
  );
}
