import Icon from "../ui/Icons";
import SetSelect, { type SelectOption } from "./SetSelect";
import SliderRow from "../ui/SliderRow";
import { createSetting } from "@/lib/setting";
import { useLocalized } from "@/lib/i18n";
import { illumUi as ui } from "@/lib/ui-strings";

export type IllumStyle = "cursor" | "gradient";

const STYLES: IllumStyle[] = ["cursor", "gradient"];

const styleSetting = createSetting<IllumStyle>({
  key: "illum-style",
  event: "illum-style-change",
  fallback: "cursor",
  parse: (raw) => (raw === "gradient" ? "gradient" : "cursor"),
});

const waveSetting = createSetting<boolean>({
  key: "illum-wave",
  event: "illum-wave-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
});

export type IllumWaveDir = "left" | "right";

const WAVE_DIRS: IllumWaveDir[] = ["left", "right"];

const waveDirSetting = createSetting<IllumWaveDir>({
  key: "illum-wave-dir",
  event: "illum-wave-dir-change",
  fallback: "right",
  parse: (raw) => (raw === "left" ? "left" : "right"),
});

export type IllumMusicStyle = "free" | "spectrum";
export type IllumMusicDir = "left" | "right" | "top" | "bottom";

const MUSIC_STYLES: IllumMusicStyle[] = ["free", "spectrum"];
const MUSIC_DIRS: IllumMusicDir[] = ["left", "right", "top", "bottom"];

const musicStyleSetting = createSetting<IllumMusicStyle>({
  key: "illum-music-style",
  event: "illum-music-style-change",
  fallback: "free",
  parse: (raw) => (raw === "spectrum" ? "spectrum" : "free"),
});

const musicDirSetting = createSetting<IllumMusicDir>({
  key: "illum-music-dir",
  event: "illum-music-dir-change",
  fallback: "bottom",
  parse: (raw) => (MUSIC_DIRS.includes(raw as IllumMusicDir) ? (raw as IllumMusicDir) : "bottom"),
});

export const DEFAULT_ILLUM_DIM = 7;
export const DEFAULT_ILLUM_LIGHT = 100;

const percent = (fallback: number) => (raw: string | null) => {
  const n = raw === null ? NaN : parseFloat(raw);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : fallback;
};

const dimSetting = createSetting<number>({
  key: "illum-dim",
  event: "illum-dim-change",
  fallback: DEFAULT_ILLUM_DIM,
  parse: percent(DEFAULT_ILLUM_DIM),
});

const lightSetting = createSetting<number>({
  key: "illum-light",
  event: "illum-light-change",
  fallback: DEFAULT_ILLUM_LIGHT,
  parse: percent(DEFAULT_ILLUM_LIGHT),
});

export const DEFAULT_ILLUM_SENS = 50;

const sensSetting = createSetting<number>({
  key: "illum-music-sens",
  event: "illum-music-sens-change",
  fallback: DEFAULT_ILLUM_SENS,
  parse: percent(DEFAULT_ILLUM_SENS),
});

const musicSetting = createSetting<boolean>({
  key: "illum-music",
  event: "illum-music-change",
  fallback: false,
  parse: (raw) => raw === "1",
  serialize: (v) => (v ? "1" : "0"),
});

export const useIllumStyle = styleSetting.use;
export const useIllumWave = waveSetting.use;
export const useIllumWaveDir = waveDirSetting.use;
export const useIllumMusic = musicSetting.use;
export const useIllumMusicStyle = musicStyleSetting.use;
export const useIllumMusicDir = musicDirSetting.use;
export const useIllumDim = dimSetting.use;
export const useIllumLight = lightSetting.use;
export const useIllumSens = sensSetting.use;

export const ILLUM_KEYS = [
  "illum-style", "illum-wave", "illum-wave-dir", "illum-music", "illum-dim", "illum-light",
  "illum-music-style", "illum-music-dir", "illum-music-sens",
];

const styleIcons: Record<IllumStyle, string> = { cursor: "target", gradient: "gradient" };

export function IllumStyleSelect() {
  const t = useLocalized(ui);
  const style = useIllumStyle();
  const labels: Record<IllumStyle, string> = { cursor: t.styleCursor, gradient: t.styleGradient };
  const options: SelectOption<IllumStyle>[] = STYLES.map((k) => ({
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

export function IllumWaveToggle({ disabled, lite }: { disabled?: boolean; lite?: boolean }) {
  const t = useLocalized(ui);
  const on = useIllumWave();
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

const waveDirIcons: Record<IllumWaveDir, string> = { left: "chevronLeft", right: "chevronRight" };

export function IllumWaveDirControl({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const dir = useIllumWaveDir();
  const labels: Record<IllumWaveDir, string> = { left: t.waveLeft, right: t.waveRight };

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

const musicStyleIcons: Record<IllumMusicStyle, string> = { free: "spark", spectrum: "sort" };

export function IllumMusicStyleSelect() {
  const t = useLocalized(ui);
  const style = useIllumMusicStyle();
  const labels: Record<IllumMusicStyle, string> = { free: t.musicFree, spectrum: t.musicSpectrum };
  const options: SelectOption<IllumMusicStyle>[] = MUSIC_STYLES.map((k) => ({
    key: k,
    label: labels[k],
    icon: musicStyleIcons[k],
  }));

  return (
    <SetSelect value={style} options={options} onPick={musicStyleSetting.set} label={t.musicStyle} />
  );
}

const musicDirIcons: Record<IllumMusicDir, string> = {
  left: "dockLeft",
  right: "dockRight",
  top: "dockTop",
  bottom: "dockBottom",
};

export function IllumMusicDirControl() {
  const t = useLocalized(ui);
  const dir = useIllumMusicDir();
  const labels: Record<IllumMusicDir, string> = {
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

export function IllumDimControl() {
  const t = useLocalized(ui);
  const dim = useIllumDim();
  return (
    <SliderRow
      id="illum-dim-input"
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

export function IllumLightControl() {
  const t = useLocalized(ui);
  const light = useIllumLight();
  return (
    <SliderRow
      id="illum-light-input"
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

export function IllumSensControl() {
  const t = useLocalized(ui);
  const sens = useIllumSens();
  return (
    <SliderRow
      id="illum-sens-input"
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

export function IllumMusicToggle({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const on = useIllumMusic();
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
