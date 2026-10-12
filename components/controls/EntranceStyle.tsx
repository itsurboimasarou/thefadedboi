import Icon from "../ui/Icons";
import SetSelect, { type SelectOption } from "./SetSelect";
import { createSetting } from "@/lib/setting";
import { useLocalized } from "@/lib/i18n";
import { entranceUi as ui } from "@/lib/ui-strings";

export type EntranceStyle = "solid" | "outline";

const STYLES: EntranceStyle[] = ["solid", "outline"];

export const ENTRANCE_REPLAY_EVT = "entrance-replay";

const styleSetting = createSetting<EntranceStyle>({
  key: "entrance-style",
  event: "entrance-style-change",
  fallback: "solid",
  parse: (raw) => (raw === "outline" ? "outline" : "solid"),
  apply: (v) => {
    if (typeof document !== "undefined") document.documentElement.dataset.entrance = v;
  },
});

export const useEntranceStyle = styleSetting.use;

const icons: Record<EntranceStyle, string> = { solid: "star4Filled", outline: "star4" };

export default function EntranceStyleControl({ disabled }: { disabled?: boolean }) {
  const t = useLocalized(ui);
  const style = useEntranceStyle();
  const labels: Record<EntranceStyle, string> = { solid: t.solid, outline: t.outline };
  const options: SelectOption<EntranceStyle>[] = STYLES.map((k) => ({
    key: k,
    label: labels[k],
    icon: icons[k],
  }));

  return (
    <>
      <SetSelect value={style} options={options} onPick={styleSetting.set} label={t.title} />
      <div className="cz-row">
        <span className="cz-note cz-note--inline">{disabled ? t.offNote : t.note}</span>
        <button
          type="button"
          className="text-btn"
          disabled={disabled}
          onClick={() => window.dispatchEvent(new CustomEvent(ENTRANCE_REPLAY_EVT))}
        >
          <Icon name="play" size={14} />
          {t.preview}
        </button>
      </div>
    </>
  );
}
