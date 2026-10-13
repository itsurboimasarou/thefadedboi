import Icon from "../ui/Icons";
import SetSelect, { type SelectOption } from "./SetSelect";
import SliderRow from "../ui/SliderRow";
import { createSetting } from "@/lib/setting";
import { useLocalized } from "@/lib/i18n";
import { prsmUi as ui } from "@/lib/ui-strings";

export type PrsmStyle = "none" | "cursor" | "gradient";

const STYLES: PrsmStyle[] = ["none", "cursor", "gradient"];

const styleSetting = createSetting<PrsmStyle>({
  key: "prsm-style",
  event: "prsm-style-change",
  fallback: "cursor",
  parse: (raw) => (STYLES.includes(raw as PrsmStyle) ? (raw as PrsmStyle) : "cursor"),
});

const waveSetting = createSetting<boolean>({
  key: "prsm-wave",
  event: "prsm-wave-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
});

export type PrsmWaveDir = "left" | "right";

const WAVE_DIRS: PrsmWaveDir[] = ["left", "right"];

const waveDirSetting = createSetting<PrsmWaveDir>({
  key: "prsm-wave-dir",
  event: "prsm-wave-dir-change",
  fallback: "right",
  parse: (raw) => (raw === "left" ? "left" : "right"),
});

export type PrsmMusicStyle = "free" | "spectrum";
export type PrsmMusicDir = "left" | "right" | "top" | "bottom";

const MUSIC_STYLES: PrsmMusicStyle[] = ["free", "spectrum"];
const MUSIC_DIRS: PrsmMusicDir[] = ["left", "right", "top", "bottom"];

const musicStyleSetting = createSetting<PrsmMusicStyle>({
  key: "prsm-music-style",
  event: "prsm-music-style-change",
  fallback: "free",
  parse: (raw) => (raw === "spectrum" ? "spectrum" : "free"),
});

const musicDirSetting = createSetting<PrsmMusicDir>({
  key: "prsm-music-dir",
  event: "prsm-music-dir-change",
  fallback: "bottom",
  parse: (raw) => (MUSIC_DIRS.includes(raw as PrsmMusicDir) ? (raw as PrsmMusicDir) : "bottom"),
});

export const DEFAULT_PRSM_DIM = 7;
export const DEFAULT_PRSM_LIGHT = 20;

const percent = (fallback: number) => (raw: string | null) => {
  const n = raw === null ? NaN : parseFloat(raw);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : fallback;
};

const dimSetting = createSetting<number>({
  key: "prsm-dim",
  event: "prsm-dim-change",
  fallback: DEFAULT_PRSM_DIM,
  parse: percent(DEFAULT_PRSM_DIM),
});

const lightSetting = createSetting<number>({
  key: "prsm-light",
  event: "prsm-light-change",
  fallback: DEFAULT_PRSM_LIGHT,
  parse: percent(DEFAULT_PRSM_LIGHT),
});

export const DEFAULT_PRSM_SENS = 50;

const sensSetting = createSetting<number>({
  key: "prsm-music-sens",
  event: "prsm-music-sens-change",
  fallback: DEFAULT_PRSM_SENS,
  parse: percent(DEFAULT_PRSM_SENS),
});

export type PrsmFollow = "relay" | "static";

const FOLLOWS: PrsmFollow[] = ["static", "relay"];

const followSetting = createSetting<PrsmFollow>({
  key: "prsm-follow",
  event: "prsm-follow-change",
  fallback: "static",
  parse: (raw) => (raw === "relay" ? "relay" : "static"),
});

export const DEFAULT_PRSM_SIZE = 100;
const SIZE_MIN = 40;
const SIZE_MAX = 200;

const sizeSetting = createSetting<number>({
  key: "prsm-size",
  event: "prsm-size-change",
  fallback: DEFAULT_PRSM_SIZE,
  parse: (raw) => {
    const n = raw === null ? NaN : parseFloat(raw);
    return Number.isFinite(n) ? Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n))) : DEFAULT_PRSM_SIZE;
  },
});

const musicSetting = createSetting<boolean>({
  key: "prsm-music",
  event: "prsm-music-change",
  fallback: false,
  parse: (raw) => raw === "1",
  serialize: (v) => (v ? "1" : "0"),
});

export const usePrsmStyle = styleSetting.use;
export const usePrsmWave = waveSetting.use;
export const usePrsmWaveDir = waveDirSetting.use;
export const usePrsmMusic = musicSetting.use;
export const usePrsmMusicStyle = musicStyleSetting.use;
export const usePrsmMusicDir = musicDirSetting.use;
export const usePrsmDim = dimSetting.use;
export const usePrsmLight = lightSetting.use;

const pulseSetting = createSetting<number>({
  key: "prsm-pulse",
  event: "prsm-pulse-change",
  fallback: 100,
  parse: percent(100),
});

export const usePrsmPulse = pulseSetting.use;
export const usePrsmSens = sensSetting.use;
export const usePrsmFollow = followSetting.use;
export const usePrsmSize = sizeSetting.use;

export type PrsmShape = "triangle" | "rhombus" | "diamond";
export type PrsmMusicColor = "accent" | "set" | "rainbow";

const SHAPES: PrsmShape[] = ["triangle", "rhombus", "diamond"];
const MUSIC_COLORS: PrsmMusicColor[] = ["accent", "set", "rainbow"];

const shapeSetting = createSetting<PrsmShape>({
  key: "prsm-shape",
  event: "prsm-shape-change",
  fallback: "triangle",
  parse: (raw) => (SHAPES.includes(raw as PrsmShape) ? (raw as PrsmShape) : "triangle"),
});

const musicColorSetting = createSetting<PrsmMusicColor>({
  key: "prsm-music-color",
  event: "prsm-music-color-change",
  fallback: "accent",
  parse: (raw) => (MUSIC_COLORS.includes(raw as PrsmMusicColor) ? (raw as PrsmMusicColor) : "accent"),
});

export const usePrsmShape = shapeSetting.use;
export const usePrsmMusicColor = musicColorSetting.use;

export const PRSM_KEYS = [
  "prsm-style", "prsm-wave", "prsm-wave-dir", "prsm-music", "prsm-dim", "prsm-light", "prsm-pulse",
  "prsm-music-style", "prsm-music-dir", "prsm-music-sens",
  "prsm-follow", "prsm-size", "prsm-shape", "prsm-music-color",
];

const styleIcons: Record<PrsmStyle, string> = {
  none: "slash",
  cursor: "cursorTrail",
  gradient: "gradient",
};

export function PrsmStyleSelect() {
  const t = useLocalized(ui);
  const style = usePrsmStyle();
  const labels: Record<PrsmStyle, string> = {
    none: t.styleNone,
    cursor: t.styleCursor,
    gradient: t.styleGradient,
  };
  const options: SelectOption<PrsmStyle>[] = STYLES.map((k) => ({
    key: k,
    label: labels[k],
    icon: styleIcons[k],
  }));

  return <SetSelect value={style} options={options} onPick={styleSetting.set} label={t.style} />;
}

function Switch({
  on,
  label,
  onToggle,
  disabled,
  title,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={disabled ? false : on}
      aria-label={label}
      className="theme-switch lite-switch"
      disabled={disabled}
      title={title}
      onClick={onToggle}
    >
      <span className="knob" aria-hidden="true" />
    </button>
  );
}

export function PrsmWaveToggle({ disabled, lite }: { disabled?: boolean; lite?: boolean }) {
  const t = useLocalized(ui);
  const on = usePrsmWave();
  return (
    <Switch
      on={on}
      label={t.wave}
      disabled={disabled || lite}
      title={lite ? t.lockedByLite : undefined}
      onToggle={() => waveSetting.set(!on)}
    />
  );
}

const waveDirIcons: Record<PrsmWaveDir, string> = { left: "chevronLeft", right: "chevronRight" };

export function PrsmWaveDirControl({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const dir = usePrsmWaveDir();
  const labels: Record<PrsmWaveDir, string> = { left: t.waveLeft, right: t.waveRight };

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.waveDir}>
      {WAVE_DIRS.map((d) => (
        <button
          key={d}
          type="button"
          role="radio"
          aria-checked={dir === d}
          aria-label={labels[d]}
          data-tip={labels[d]}
          className={`shape-toggle${dir === d ? " shape-toggle--on" : ""}`}
          disabled={disabled}
          onClick={() => waveDirSetting.set(d)}
        >
          <Icon name={waveDirIcons[d]} size={16} />
        </button>
      ))}
    </div>
  );
}

const musicStyleIcons: Record<PrsmMusicStyle, string> = { free: "droplet", spectrum: "sort" };

export function PrsmMusicStyleSelect() {
  const t = useLocalized(ui);
  const style = usePrsmMusicStyle();
  const labels: Record<PrsmMusicStyle, string> = { free: t.musicFree, spectrum: t.musicSpectrum };
  const options: SelectOption<PrsmMusicStyle>[] = MUSIC_STYLES.map((k) => ({
    key: k,
    label: labels[k],
    icon: musicStyleIcons[k],
  }));

  return (
    <SetSelect value={style} options={options} onPick={musicStyleSetting.set} label={t.musicStyle} />
  );
}

const musicDirIcons: Record<PrsmMusicDir, string> = {
  left: "dockLeft",
  right: "dockRight",
  top: "dockTop",
  bottom: "dockBottom",
};

export function PrsmMusicDirControl() {
  const t = useLocalized(ui);
  const dir = usePrsmMusicDir();
  const labels: Record<PrsmMusicDir, string> = {
    left: t.fromLeft,
    right: t.fromRight,
    top: t.fromTop,
    bottom: t.fromBottom,
  };

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.musicDir}>
      {MUSIC_DIRS.map((d) => (
        <button
          key={d}
          type="button"
          role="radio"
          aria-checked={dir === d}
          aria-label={labels[d]}
          data-tip={labels[d]}
          className={`shape-toggle${dir === d ? " shape-toggle--on" : ""}`}
          onClick={() => musicDirSetting.set(d)}
        >
          <Icon name={musicDirIcons[d]} size={16} />
        </button>
      ))}
    </div>
  );
}

export function PrsmDimControl() {
  const t = useLocalized(ui);
  const dim = usePrsmDim();
  return (
    <SliderRow
      id="prsm-dim-input"
      label={t.dim}
      readout={`${dim}%`}
      value={dim}
      min={0}
      max={100}
      step={1}
      onChange={dimSetting.set}
    />
  );
}

export function PrsmPulseControl() {
  const t = useLocalized(ui);
  const pulse = usePrsmPulse();
  return (
    <SliderRow
      id="prsm-pulse-input"
      label={t.pulse}
      readout={`${pulse}%`}
      value={pulse}
      min={0}
      max={100}
      step={1}
      onChange={pulseSetting.set}
    />
  );
}

export function PrsmLightControl() {
  const t = useLocalized(ui);
  const light = usePrsmLight();
  return (
    <SliderRow
      id="prsm-light-input"
      label={t.light}
      readout={`${light}%`}
      value={light}
      min={0}
      max={100}
      step={1}
      onChange={lightSetting.set}
    />
  );
}

const followIcons: Record<PrsmFollow, string> = { relay: "route", static: "slashCircle" };

export function PrsmFollowSelect() {
  const t = useLocalized(ui);
  const follow = usePrsmFollow();
  const labels: Record<PrsmFollow, string> = { relay: t.followRelay, static: t.followStatic };
  const options: SelectOption<PrsmFollow>[] = FOLLOWS.map((k) => ({
    key: k,
    label: labels[k],
    icon: followIcons[k],
  }));

  return <SetSelect value={follow} options={options} onPick={followSetting.set} label={t.follow} />;
}

export function PrsmSizeControl() {
  const t = useLocalized(ui);
  const size = usePrsmSize();
  return (
    <SliderRow
      id="prsm-size-input"
      label={t.size}
      readout={`${size}%`}
      value={size}
      min={SIZE_MIN}
      max={SIZE_MAX}
      step={5}
      onChange={sizeSetting.set}
    />
  );
}

const shapeIcons: Record<PrsmShape, string> = {
  triangle: "triangle",
  rhombus: "rhombus",
  diamond: "diamond",
};

export function PrsmShapeSelect() {
  const t = useLocalized(ui);
  const shape = usePrsmShape();
  const labels: Record<PrsmShape, string> = {
    triangle: t.shapeTriangle,
    rhombus: t.shapeRhombus,
    diamond: t.shapeDiamond,
  };
  const options: SelectOption<PrsmShape>[] = SHAPES.map((k) => ({
    key: k,
    label: labels[k],
    icon: shapeIcons[k],
  }));

  return <SetSelect value={shape} options={options} onPick={shapeSetting.set} label={t.shape} />;
}

const musicColorIcons: Record<PrsmMusicColor, string> = {
  accent: "paintbrush",
  set: "colorFilter",
  rainbow: "rainbow",
};

export function PrsmMusicColorSelect() {
  const t = useLocalized(ui);
  const color = usePrsmMusicColor();
  const labels: Record<PrsmMusicColor, string> = {
    accent: t.colorAccent,
    set: t.colorSet,
    rainbow: t.colorRainbow,
  };
  const options: SelectOption<PrsmMusicColor>[] = MUSIC_COLORS.map((k) => ({
    key: k,
    label: labels[k],
    icon: musicColorIcons[k],
  }));

  return (
    <SetSelect value={color} options={options} onPick={musicColorSetting.set} label={t.musicColor} />
  );
}

export function PrsmSensControl() {
  const t = useLocalized(ui);
  const sens = usePrsmSens();
  return (
    <SliderRow
      id="prsm-sens-input"
      label={t.sens}
      readout={`${sens}%`}
      value={sens}
      min={0}
      max={100}
      step={1}
      onChange={sensSetting.set}
    />
  );
}

export function PrsmMusicToggle({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const on = usePrsmMusic();
  return (
    <Switch
      on={on}
      label={t.music}
      disabled={disabled}
      title={disabled ? t.lockedByLite : undefined}
      onToggle={() => musicSetting.set(!on)}
    />
  );
}

export function MediaBackdropToggle({
  on,
  onToggle,
  disabled,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  disabled?: boolean;
  label: string;
}) {
  return <Switch on={on} label={label} disabled={disabled} onToggle={onToggle} />;
}
