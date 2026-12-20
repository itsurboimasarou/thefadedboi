import type { ComponentType, CSSProperties, ReactNode } from "react";
import type { Localized } from "./i18n";
import type { AccentVariant } from "./configs/accents.config";

export interface Fact { label: string; value: string }

export type StatusState = "online" | "away" | "busy" | "offline";
export interface StatusWindow { state: StatusState; from: number; to: number }
export interface StatusConfig {
  override: StatusState | null;
  timezone: string;
  schedule: StatusWindow[];
  labels: Record<StatusState, string>;
}

export interface LinkItem { label: string; value: string; href: string }
export interface Project {
  title: string;
  description: Localized<string>;
  tags: string[];
  href?: string;
  visibility: "public" | "private" | "none";
}
export interface JourneyStop { period: string; role: string; org: string; note: string }
export interface Like { label: string; text: string }

export interface GalleryAlbum {
  folder: string;
}

export interface Manifest {
  version: number;
  photos: GalleryAlbum[];
  videos: GalleryAlbum[];
}

export type ScannedGalleryAlbum = GalleryAlbum & {
  name: string;
  year?: number;
  images: GalleryImage[];
};

export type ScannedVideoAlbum = GalleryAlbum & {
  name: string;
  year?: number;
  videos: GalleryVideo[];
};

export type GalleryImage =
  | string
  | {
      full: string;
      thumb?: string;
      name?: string;
      device?: string;
      album?: string;
      month?: string;
      day?: number;
      date?: string;
      ratio?: number;
      heavy?: boolean;
    };

export interface VideoInfo {
  container?: string;
  bytes?: number;
  width?: number;
  height?: number;
  duration?: number;
  frameRate?: number;
  bitrate?: number;
  videoCodec?: string;
  bitDepth?: number;
  hdr?: string;
  audioCodec?: string;
  recordedAt?: string;
}

export interface GalleryVideo {
  src: string;
  name: string;
  brief?: string;
  info?: VideoInfo;
}

export type AudioFormat = "MP3" | "FLAC" | "OGG" | "WAV" | "M4A";

export interface TrackMeta {
  file: string;
  title?: string;
  artist?: string;
  album?: string;
  cover?: string;
  format?: AudioFormat;
  bitrate?: number;
  bitDepth?: number;
  sampleRate?: number;
  lossless?: boolean;
  duration?: number;
  hasCover?: boolean;
}

export interface Playlist {
  artist?: string;
  folder: string;
  cover?: string;
  tracks: TrackMeta[];
}

export interface MusicManifest {
  version: number;
  playlists: Playlist[];
}

export interface Track extends Omit<TrackMeta, "title" | "hasCover"> {
  title: string;
  url: string;
}

export type ScannedPlaylist = Omit<Playlist, "tracks" | "cover"> & {
  cover?: string;
  tracks: Track[];
};

export interface Spec { label: Localized<string>; value: string }
export interface DeviceItem {
  name: string;
  tag?: string;
  image?: string;
  specs?: Spec[];
  detail?: Localized<string>;
  icon?: string;
  year?: string;
}
export interface DeviceSection {
  categoryName: Localized<string>;
  category: string;
  layout?: "collection";
  description?: Localized<string>;
  items: DeviceItem[];
}

export interface WithChildren { children?: ReactNode }

export type IconMotion =
  | "wiggle" | "bounce" | "spin" | "swing" | "pulse" | "pop"
  | "nudge" | "shake" | "tada" | "rubber" | "heartbeat" | "flip";

export interface ThemeIconArt { small: string; large: string }

export interface ThemeIconGlyph {
  viewBox: string;
  elements: ReadonlyArray<{ tag: string; attributes: Record<string, string | number> }>;
}

export interface ThemeIconSprite {
  href: string;
  viewBox: string;
  map: Record<string, string | readonly [string, string]>;
}

export interface ThemeIcons {
  images?: Record<string, ThemeIconArt>;
  sprite?: ThemeIconSprite;
  glyphs?: Record<string, ThemeIconGlyph | readonly [ThemeIconGlyph, ThemeIconGlyph]>;
  weight?: "Regular" | "Filled";
  swap?: Record<string, string>;
  motion?: Record<string, IconMotion>;
}

export interface SkyRate { gapMin: number; gapMax: number; maxLive: number }
export interface ThemeSky {
  rates: [SkyRate, SkyRate, SkyRate, SkyRate];
  make: () => CSSProperties;
  className: string;
  glyph?: ReactNode;
  icon: string;
  ui: Localized<{
    stars: string;
    aboutStars: string;
    starsTip: string;
    lockedByLite: string;
    rate: string;
    rates: [string, string, string, string];
    cost: [string, string];
  }>;
}

export interface ThemePalette {
  key: string;
  name: Localized<string>;
  description?: Localized<string>;
  scheme?: "dark" | "light";
  accent: { dark: AccentVariant; light?: AccentVariant };
  preview?: { dark: string; light?: string };
}

export interface ThemeDef {
  id: string;
  name: string;
  description: Localized<string>;
  backgroundCredit?: { author: string; site: string; url: string };
  preview?: { dark: string; light?: string };
  backdrop?: boolean;
  season?: { from: [number, number]; to: [number, number] };
  sky?: ThemeSky;
  stars?: boolean;
  scheme?: "dark" | "light";
  shape?: "rounded" | "pill";
  customBar?: boolean;
  accent?: { dark: AccentVariant; light?: AccentVariant };
  palettes?: ThemePalette[];
  windowMotion?: "aero";
  icons?: ThemeIcons;
  scene?: ComponentType;
  lookControls?: ComponentType;
  themeControls?: ComponentType;
  backdropControls?: ComponentType;
  backdropPreview?: ComponentType;
}
