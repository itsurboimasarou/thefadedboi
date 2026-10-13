import Icon from "../ui/Icons";
import SetSelect, { type SelectOption } from "./SetSelect";
import { createSetting } from "@/lib/setting";
import { useLocalized } from "@/lib/i18n";
import { entranceUi as ui } from "@/lib/ui-strings";

export type EntranceStyle = "solid" | "outline";

const STYLES: EntranceStyle[] = ["solid", "outline"];

export const ENTRANCE_REPLAY_EVT = "entrance-replay";

const show = (v: EntranceStyle) => {
  if (typeof document !== "undefined") document.documentElement.dataset.entrance = v;
};
const showEnding = (v: EntranceEnding) => {
  if (typeof document !== "undefined") document.documentElement.dataset.entranceEnd = v;
};
const pickRandom = <T,>(from: T[]) => from[Math.floor(Math.random() * from.length)];

const styleSetting = createSetting<EntranceStyle>({
  key: "entrance-style",
  event: "entrance-style-change",
  fallback: "solid",
  parse: (raw) => (raw === "outline" ? "outline" : "solid"),
  apply: show,
});

const shuffleSetting = createSetting<boolean>({
  key: "entrance-shuffle",
  event: "entrance-shuffle-change",
  fallback: false,
  parse: (raw) => raw === "1",
  serialize: (v) => (v ? "1" : "0"),
  apply: (on) => {
    if (on) return;
    show(styleSetting.get());
    showEnding(endingSetting.get());
  },
});

export type EntranceEnding = "blow" | "fade";

const ENDINGS: EntranceEnding[] = ["blow", "fade"];

const endingSetting = createSetting<EntranceEnding>({
  key: "entrance-ending",
  event: "entrance-ending-change",
  fallback: "blow",
  parse: (raw) => (raw === "fade" ? "fade" : "blow"),
  apply: (v) => showEnding(v),
});

const loaderSetting = createSetting<boolean>({
  key: "entrance-loader",
  event: "entrance-loader-change",
  fallback: false,
  parse: (raw) => raw === "1",
  serialize: (v) => (v ? "1" : "0"),
});

export const useEntranceLoader = loaderSetting.use;
export const useEntranceStyle = styleSetting.use;
export const useEntranceEnding = endingSetting.use;

export const useEntranceShuffle = shuffleSetting.use;

export function EntranceShuffleToggle({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const on = useEntranceShuffle();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={disabled ? false : on}
      aria-label={t.shuffle}
      data-tip={t.shuffle}
      className="theme-switch lite-switch"
      disabled={disabled}
      onClick={() => shuffleSetting.set(!on)}
    >
      <span className="knob" aria-hidden="true" />
    </button>
  );
}

const icons: Record<EntranceStyle, string> = { solid: "componentFilled", outline: "component" };

export default function EntranceStyleControl({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const style = useEntranceStyle();
  const shuffle = useEntranceShuffle();
  const ending = useEntranceEnding();
  const loader = useEntranceLoader();
  const endingLabels: Record<EntranceEnding, string> = { blow: t.endBlow, fade: t.endFade };
  const endingOptions: SelectOption<EntranceEnding>[] = ENDINGS.map((k) => ({
    key: k,
    label: endingLabels[k],
  }));
  const labels: Record<EntranceStyle, string> = { solid: t.solid, outline: t.outline };
  const options: SelectOption<EntranceStyle>[] = STYLES.map((k) => ({
    key: k,
    label: labels[k],
    icon: icons[k],
  }));

  const preview = () => {
    if (shuffle) {
      show(pickRandom(STYLES));
      showEnding(pickRandom(ENDINGS));
    }
    window.dispatchEvent(new CustomEvent(ENTRANCE_REPLAY_EVT));
  };

  return (
    <>
      <div className={shuffle ? "cz-locked" : undefined} aria-disabled={shuffle || undefined}>
        <SetSelect value={style} options={options} onPick={styleSetting.set} label={t.title} />
      </div>
      <div className={`cz-sub${shuffle ? " cz-locked" : ""}`} aria-disabled={shuffle || undefined}>
        <span className="cz-pair-name">{t.ending}</span>
        <SetSelect value={ending} options={endingOptions} onPick={endingSetting.set} label={t.ending} />
      </div>
      <div className="cz-row">
        <span className="cz-pair-name">{t.loader}</span>
        <button
          type="button"
          role="switch"
          aria-checked={disabled ? false : loader}
          aria-label={t.loader}
          data-tip={t.loaderTip}
          className="theme-switch lite-switch"
          disabled={disabled}
          onClick={() => loaderSetting.set(!loader)}
        >
          <span className="knob" aria-hidden="true" />
        </button>
      </div>
      <div className="cz-row">
        <span className="cz-note cz-note--inline">
          {disabled ? t.offNote : shuffle ? t.shuffleNote : t.note}
        </span>
        <button type="button" className="text-btn" disabled={disabled} onClick={preview}>
          <Icon name="play" size={14} />
          {t.preview}
        </button>
      </div>
    </>
  );
}
