#!/usr/bin/env node
/**
 * Build-time static SVG sprite generator.
 *
 * Extracts ONLY the exact icons referenced by the app from:
 *  - @fluentui/react-icons  -> public/icons/core.svg
 *  - @mingcute/icons        -> public/icons/bloom.svg
 *
 * Also writes tiny TypeScript symbol maps + content-hashed URLs to:
 *  - lib/icon-sprites.ts
 *
 * Run with: npm run build:icons
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const selfPath = fileURLToPath(import.meta.url);
const IF_NEEDED = process.argv.includes("--if-needed");

const OUTPUT_FILES = [
  path.join(rootDir, "public", "icons", "core.svg"),
  path.join(rootDir, "public", "icons", "bloom.svg"),
  path.join(rootDir, "lib", "icon-sprites.ts"),
  path.join(rootDir, "components", "themes", "bloom", "icons.ts"),
];

function isUpToDate() {
  try {
    const srcMtime = fs.statSync(selfPath).mtimeMs;
    const outMtimes = OUTPUT_FILES.map((f) => fs.statSync(f).mtimeMs);
    const oldestOut = Math.min(...outMtimes);
    // Tolerate 1s clock/checkout jitter (e.g. fresh git clone on Vercel)
    return srcMtime <= oldestOut + 1000;
  } catch {
    return false;
  }
}

// ── 1. Core (Fluent UI) icon manifest ──────────────────────────────────────
// Each entry maps logical icon name -> either a single Fluent export name
// or [RegularExport, FilledExport], plus optional transform ("flipY").
const CORE_MANIFEST = {
  check: ["CheckmarkRegular", "CheckmarkFilled"],
  phone: ["PhoneRegular", "PhoneFilled"],
  laptop: ["LaptopRegular", "LaptopFilled"],
  gear: ["SettingsRegular", "SettingsFilled"],
  camera: ["CameraRegular", "CameraFilled"],
  user: ["PersonRegular", "PersonFilled"],
  spark: ["SparkleRegular", "SparkleFilled"],
  pen: ["PenRegular", "PenFilled"],
  info: ["InfoRegular", "InfoFilled"],
  infoFilled: "InfoFilled",
  mail: ["MailRegular", "MailFilled"],
  share: ["ShareRegular", "ShareFilled"],
  briefcase: ["BriefcaseRegular", "BriefcaseFilled"],
  notebook: ["NotebookRegular", "NotebookFilled"],
  route: ["ArrowRoutingRegular", "ArrowRoutingFilled"],
  image: ["ImageRegular", "ImageFilled"],
  imageMountain: ["WallpaperRegular", "WallpaperFilled"],
  blog: ["DocumentTextRegular", "DocumentTextFilled"],
  trophy: ["TrophyRegular", "TrophyFilled"],
  download: ["ArrowDownloadRegular", "ArrowDownloadFilled"],
  display: ["DesktopRegular", "DesktopFilled"],
  chip: ["DeveloperBoardRegular", "DeveloperBoardFilled"],
  memory: ["RamRegular", "RamFilled"],
  motherboard: ["BoardRegular", "BoardFilled"],
  gpu: ["DeveloperBoardLightningRegular", "DeveloperBoardLightningFilled"],
  battery: ["Battery10Regular", "Battery10Filled"],
  os: ["WindowRegular", "WindowFilled"],
  weight: ["ScalesRegular", "ScalesFilled"],
  storage: ["HardDriveRegular", "HardDriveFilled"],
  tag: ["TagRegular", "TagFilled"],
  keyboard: ["KeyboardRegular", "KeyboardFilled"],
  mouse: ["CursorClickRegular", "CursorClickFilled"],
  headphones: ["HeadphonesRegular", "HeadphonesFilled"],
  microphone: ["MicRegular", "MicFilled"],
  heart: ["HeartRegular", "HeartFilled"],
  cake: ["FoodCakeRegular", "FoodCakeFilled"],
  target: ["TargetRegular", "TargetFilled"],
  pin: ["LocationRegular", "LocationFilled"],
  sun: ["WeatherSunnyRegular", "WeatherSunnyFilled"],
  slash: ["ProhibitedRegular", "ProhibitedFilled"],
  moon: ["WeatherMoonRegular", "WeatherMoonFilled"],
  snowflake: ["WeatherSnowflakeRegular", "WeatherSnowflakeFilled"],
  gift: ["GiftRegular", "GiftFilled"],
  home: ["HomeRegular", "HomeFilled"],
  contacts: ["MailRegular", "MailFilled"],
  portfolio: ["BriefcaseRegular", "BriefcaseFilled"],
  devices: ["PhoneDesktopRegular", "PhoneDesktopFilled"],
  devices3: ["PhoneLaptopRegular", "PhoneLaptopFilled"],
  colorSwatch: ["ColorRegular", "ColorFilled"],
  shapes: ["ShapesRegular", "ShapesFilled"],
  bars: ["WebAssetRegular", "WebAssetFilled"],
  borderAll: ["BorderAllRegular", "BorderAllFilled"],
  barSpacing: ["BorderTopBottomRegular", "BorderTopBottomFilled"],
  bubble: ["BubbleMultipleRegular", "BubbleMultipleFilled"],
  playDotted: ["PlayCircleHintRegular", "PlayCircleHintFilled"],
  colorFilter: ["PhotoFilterRegular", "PhotoFilterFilled"],
  component: ["PuzzlePieceRegular", "PuzzlePieceFilled"],
  clover: "CloverRegular",
  cloverFilled: "CloverFilled",
  componentFilled: "PuzzlePieceFilled",
  slashCircle: ["CircleOffRegular", "CircleOffFilled"],
  thumbtack: ["PinRegular", "PinFilled"],
  dockTop: { pair: ["PanelBottomRegular", "PanelBottomFilled"], flipY: true },
  dockBottom: ["PanelBottomRegular", "PanelBottomFilled"],
  dockLeft: ["PanelLeftRegular", "PanelLeftFilled"],
  dockRight: ["PanelRightRegular", "PanelRightFilled"],
  star4: ["SparkleRegular", "SparkleFilled"],
  startrail: ["StarEmphasisRegular", "StarEmphasisFilled"],
  star4Filled: "SparkleFilled",
  themeAuto: ["DarkThemeRegular", "DarkThemeFilled"],
  leaf: ["LeafOneRegular", "LeafOneFilled"],
  bolt: ["FlashRegular", "FlashFilled"],
  boltOff: ["FlashOffRegular", "FlashOffFilled"],
  caution: ["WarningRegular", "WarningFilled"],
  droplet: ["DropRegular", "DropFilled"],
  cursorTrail: ["CursorRegular", "CursorFilled"],
  clock: ["ClockRegular", "ClockFilled"],
  gradient: ["BlurRegular", "BlurFilled"],
  media: ["VideoClipRegular", "VideoClipFilled"],
  arrowDownRight: ["ArrowDownRightRegular", "ArrowDownRightFilled"],
  arrowDownLeft: ["ArrowDownLeftRegular", "ArrowDownLeftFilled"],
  theme: ["PaintBucketBrushRegular", "PaintBucketBrushFilled"],
  paintbrush: ["PaintBrushRegular", "PaintBrushFilled"],
  wallBrush: ["PaintBrushSparkleRegular", "PaintBrushSparkleFilled"],
  chevronDown: ["ChevronDownRegular", "ChevronDownFilled"],
  chevronLeft: ["ChevronLeftRegular", "ChevronLeftFilled"],
  chevronRight: ["ChevronRightRegular", "ChevronRightFilled"],
  circleArrow: ["ArrowCounterclockwiseRegular", "ArrowCounterclockwiseFilled"],
  close: ["DismissRegular", "DismissFilled"],
  layers: ["LayerRegular", "LayerFilled"],
  globe: ["GlobeRegular", "GlobeFilled"],
  music: ["MusicNote2Regular", "MusicNote2Filled"],
  shrink: ["ArrowMinimizeRegular", "ArrowMinimizeFilled"],
  expand: ["ArrowMaximizeRegular", "ArrowMaximizeFilled"],
  fullscreen: ["FullScreenMaximizeRegular", "FullScreenMaximizeFilled"],
  exitFullscreen: ["FullScreenMinimizeRegular", "FullScreenMinimizeFilled"],
  film: ["FilmstripRegular", "FilmstripFilled"],
  play: ["PlayRegular", "PlayFilled"],
  pause: ["PauseRegular", "PauseFilled"],
  skipBack: ["PreviousRegular", "PreviousFilled"],
  skipForward: ["NextRegular", "NextFilled"],
  repeat: ["ArrowRepeatAllRegular", "ArrowRepeatAllFilled"],
  repeatOne: ["ArrowRepeat1Regular", "ArrowRepeat1Filled"],
  shuffle: ["ArrowShuffleRegular", "ArrowShuffleFilled"],
  list: ["TextBulletListRegular", "TextBulletListFilled"],
  sort: ["ArrowSortRegular", "ArrowSortFilled"],
  search: "SearchRegular",
  filter: ["FilterRegular", "FilterFilled"],
  calendar: ["CalendarLtrRegular", "CalendarLtrFilled"],
  playOnce: ["NextFrameRegular", "NextFrameFilled"],
  volumeHigh: ["Speaker2Regular", "Speaker2Filled"],
  collection: ["CollectionsRegular", "CollectionsFilled"],
  box: ["CubeRegular", "CubeFilled"],
  album: ["AlbumRegular", "AlbumFilled"],
  reel: ["MoviesAndTvRegular", "MoviesAndTvFilled"],
  lampOn: "LightbulbFilled",
  lampSlash: "LightbulbRegular",
  volumeMute: ["SpeakerMuteRegular", "SpeakerMuteFilled"],
  shirt: ["ShirtRegular", "ShirtFilled"],
};

// ── 2. Bloom (MingCute) icon manifest ──────────────────────────────────────
// Maps logical icon name -> mingcute slug or { regular, filled } or single "style/slug".
const BLOOM_MANIFEST = {
  home: "home-2",
  user: "user-3",
  portfolio: "briefcase",
  briefcase: "briefcase",
  image: "pic",
  imageMountain: "pic",
  devices: "device",
  devices3: "device",
  music: "music-2",
  gear: "settings-3",
  info: "information",
  infoFilled: "core-filled/information",
  sun: "sun",
  moon: "moon",
  bolt: "lightning",
  display: "monitor",
  close: "close",
  heart: "heart",
  share: "share-2",
  pen: "edit-2",
  spark: "sparkles",
  star4: "sparkles",
  star4Filled: "core-filled/sparkles",
  startrail: "flower-2",
  sparkles: "flower-2",
  play: "play",
  pause: "pause",
  skipBack: "skip-previous",
  skipForward: "skip-forward",
  repeat: "repeat",
  repeatOne: "repeat-one",
  shuffle: "shuffle",
  volumeHigh: "volume",
  volumeMute: "volume-mute",
  search: "core-regular/search",
  filter: "filter",
  calendar: "calendar",
  clock: "time",
  colorSwatch: "palette",
  theme: "palette",
  wallBrush: "paint-brush",
  paintbrush: "paint-brush",
  layers: "layers",
  globe: "globe",
  trophy: "trophy",
  camera: "camera-2",
  keyboard: "keyboard",
  mouse: "mouse",
  headphones: "headphone",
  microphone: "mic",
  battery: "battery-3",
  chip: "chip",
  notebook: "book-2",
  blog: "document-2",
  leaf: "leaf",
  check: "check",
  chevronDown: "down",
  chevronLeft: "left",
  chevronRight: "right",
  circleArrow: "refresh-2",
  download: "download-2",
  tag: "tag",
  pin: "location",
  cake: "cake",
  target: "target",
  expand: "fullscreen-2",
  shrink: "fullscreen-exit-2",
  fullscreen: "fullscreen",
  exitFullscreen: "fullscreen-exit",
  media: "video",
  film: "film",
  reel: "film",
  album: "album",
  collection: "album",
  box: "cube",
  shirt: "t-shirt",
  list: "list-check",
  sort: "sort-descending",
  caution: "warning",
  droplet: "drop",
  lampOn: "core-filled/bulb",
  lampSlash: "core-regular/bulb",
  phone: "cellphone",
  laptop: "laptop",
  mail: "mail",
  contacts: "mail",
  storage: "drive",
  power: "power",
};

function escAttr(v) {
  return String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

// ── Extract Fluent icons from node_modules/@fluentui/react-icons ───────────
function loadFluentIcons(neededNames) {
  const iconsDir = path.join(rootDir, "node_modules", "@fluentui", "react-icons", "lib", "icons");
  const files = fs.readdirSync(iconsDir).filter((f) => f.endsWith(".js"));
  const found = new Map();

  // Matches: export const FooRegular = ( /*#__PURE__*/createFluentIcon('FooRegular', "1em", ["M..."]));
  const lineRe = /^export const (\w+)\s*=\s*\(\s*\/\*#__PURE__\*\/createFluentIcon\('([^']+)',\s*"([^"]+)",\s*(\[[\s\S]*?\])(?:,\s*\{[\s\S]*?\})?\)\);?$/;

  for (const file of files) {
    if (found.size === neededNames.size) break;
    const content = fs.readFileSync(path.join(iconsDir, file), "utf8");
    for (const line of content.split("\n")) {
      if (!line.startsWith("export const ")) continue;
      const m = lineRe.exec(line.trim());
      if (!m) continue;
      const [, exportName, , widthRaw, pathsJson] = m;
      if (!neededNames.has(exportName)) continue;
      const vb = widthRaw === "1em" ? "20" : widthRaw;
      const paths = JSON.parse(pathsJson);
      found.set(exportName, { viewBox: `0 0 ${vb} ${vb}`, vbSize: Number(vb), paths });
    }
  }

  const missing = [...neededNames].filter((n) => !found.has(n));
  if (missing.length) {
    throw new Error(`Missing Fluent UI icons: ${missing.join(", ")}`);
  }
  return found;
}

// ── Extract MingCute icons from node_modules/@mingcute/icons ───────────────
async function loadMingcuteIcons(neededSpecs) {
  const found = new Map();
  for (const spec of neededSpecs) {
    const mod = await import(`@mingcute/icons/${spec}`);
    const def = mod.default;
    if (!def || !Array.isArray(def.elements)) {
      throw new Error(`Invalid MingCute icon: ${spec}`);
    }
    found.set(spec, def);
  }
  return found;
}

function renderElements(elements) {
  return elements
    .map((el) => {
      const attrs = Object.entries(el.attributes || {})
        .map(([k, v]) => `${k}="${escAttr(v)}"`)
        .join(" ");
      return `<${el.tag} ${attrs}/>`;
    })
    .join("");
}

function hashOf(content) {
  return crypto.createHash("sha1").update(content).digest("hex").slice(0, 8);
}

async function main() {
  if (IF_NEEDED) {
    if (isUpToDate()) return;
    const hasSources = fs.existsSync(path.join(rootDir, "node_modules", "@fluentui", "react-icons", "lib", "icons"));
    if (!hasSources && OUTPUT_FILES.every((f) => fs.existsSync(f))) return;
  }

  // 1. Collect all unique Fluent export names needed
  const neededFluent = new Set();
  for (const entry of Object.values(CORE_MANIFEST)) {
    if (typeof entry === "string") neededFluent.add(entry);
    else if (Array.isArray(entry)) { neededFluent.add(entry[0]); neededFluent.add(entry[1]); }
    else { neededFluent.add(entry.pair[0]); neededFluent.add(entry.pair[1]); }
  }

  const fluentData = loadFluentIcons(neededFluent);

  // Deduplicate symbols by Fluent export name (plus flipY variant)
  const coreSymbols = new Map();
  const coreMap = {};

  function ensureFluentSymbol(exportName, flipY = false) {
    const symId = flipY ? `${exportName}__flipY` : exportName;
    if (!coreSymbols.has(symId)) {
      const { viewBox, vbSize, paths } = fluentData.get(exportName);
      const inner = paths.map((d) => `<path d="${escAttr(d)}"/>`).join("");
      const body = flipY ? `<g transform="translate(0 ${vbSize}) scale(1 -1)">${inner}</g>` : inner;
      coreSymbols.set(symId, `<symbol id="${symId}" viewBox="${viewBox}">${body}</symbol>`);
    }
    return symId;
  }

  for (const [name, entry] of Object.entries(CORE_MANIFEST)) {
    if (typeof entry === "string") {
      coreMap[name] = ensureFluentSymbol(entry, false);
    } else if (Array.isArray(entry)) {
      coreMap[name] = [ensureFluentSymbol(entry[0], false), ensureFluentSymbol(entry[1], false)];
    } else {
      coreMap[name] = [ensureFluentSymbol(entry.pair[0], !!entry.flipY), ensureFluentSymbol(entry.pair[1], !!entry.flipY)];
    }
  }

  const coreSvg = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${[...coreSymbols.values()].join("")}</svg>\n`;

  // 2. Collect all unique MingCute specs needed
  const neededMingcute = new Set();
  for (const entry of Object.values(BLOOM_MANIFEST)) {
    if (entry.includes("/")) neededMingcute.add(entry);
    else {
      neededMingcute.add(`core-regular/${entry}`);
      neededMingcute.add(`core-filled/${entry}`);
    }
  }

  const mingcuteData = await loadMingcuteIcons(neededMingcute);
  const bloomSymbols = new Map();
  const bloomMap = {};

  function ensureBloomSymbol(spec) {
    const symId = spec.replace(/^core-regular\//, "r-").replace(/^core-filled\//, "f-");
    if (!bloomSymbols.has(symId)) {
      const def = mingcuteData.get(spec);
      const inner = renderElements(def.elements);
      bloomSymbols.set(symId, `<symbol id="${symId}" viewBox="${escAttr(def.viewBox)}">${inner}</symbol>`);
    }
    return symId;
  }

  for (const [name, entry] of Object.entries(BLOOM_MANIFEST)) {
    if (entry.includes("/")) {
      bloomMap[name] = ensureBloomSymbol(entry);
    } else {
      bloomMap[name] = [ensureBloomSymbol(`core-regular/${entry}`), ensureBloomSymbol(`core-filled/${entry}`)];
    }
  }

  const bloomSvg = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${[...bloomSymbols.values()].join("")}</svg>\n`;

  // 3. Write SVG sprites to public/icons/
  const outDir = path.join(rootDir, "public", "icons");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "core.svg"), coreSvg, "utf8");
  fs.writeFileSync(path.join(outDir, "bloom.svg"), bloomSvg, "utf8");

  const coreHash = hashOf(coreSvg);
  const bloomHash = hashOf(bloomSvg);

  // 4. Write generated TypeScript symbol lookup tables
  const coreTs = `// Auto-generated by scripts/build-icons.mjs — do not edit by hand.
// Regenerate with: npm run build:icons

export const CORE_SPRITE_URL = "/icons/core.svg?v=${coreHash}";

export const coreIconMap: Record<string, string | readonly [string, string]> = ${JSON.stringify(coreMap, null, 2)};
`;
  fs.writeFileSync(path.join(rootDir, "lib", "icon-sprites.ts"), coreTs, "utf8");

  const bloomTs = `// Auto-generated by scripts/build-icons.mjs — do not edit by hand.
// Regenerate with: npm run build:icons
import type { ThemeIconSprite } from "@/lib/types";

export const bloomIconSprite: ThemeIconSprite = {
  href: "/icons/bloom.svg?v=${bloomHash}",
  viewBox: "0 0 24 24",
  map: ${JSON.stringify(bloomMap, null, 2)},
};
`;
  fs.writeFileSync(path.join(rootDir, "components", "themes", "bloom", "icons.ts"), bloomTs, "utf8");

  console.log(
    `Built icon sprites:\n` +
      `  public/icons/core.svg              (${coreSymbols.size} symbols, ${(Buffer.byteLength(coreSvg) / 1024).toFixed(1)} KB)\n` +
      `  public/icons/bloom.svg             (${bloomSymbols.size} symbols, ${(Buffer.byteLength(bloomSvg) / 1024).toFixed(1)} KB)\n` +
      `  lib/icon-sprites.ts                (${(Buffer.byteLength(coreTs) / 1024).toFixed(1)} KB)\n` +
      `  components/themes/bloom/icons.ts   (${(Buffer.byteLength(bloomTs) / 1024).toFixed(1)} KB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
