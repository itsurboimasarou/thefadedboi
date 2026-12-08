import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { barModeUi as ui } from "@/lib/ui-strings";
import { createSetting } from "@/lib/setting";

export type BarMode = "mono" | "duo";

const MODES: BarMode[] = ["mono", "duo"];

const modeSetting = createSetting<BarMode>({
  key: "bar-mode",
  event: "bar-mode-change",
  fallback: "duo",
  parse: (raw) => (raw === "mono" || raw === "hubar" ? "mono" : "duo"),
  apply: (v) => {
    if (typeof document !== "undefined") document.documentElement.dataset.barMode = v;
  },
});

export const getBarMode = modeSetting.get;
export const setBarMode = modeSetting.set;
export const useBarMode = modeSetting.use;

const icons: Record<BarMode, string> = { mono: "shapePill", duo: "dualBlock" };

export default function BarModeControl() {
  const t = useLocalized(ui);
  const mode = useBarMode();
  const labels: Record<BarMode, string> = { mono: t.mono, duo: t.duo };

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.mode}>
      {MODES.map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          aria-label={labels[m]}
          data-tip={labels[m]}
          className={`shape-toggle${mode === m ? " shape-toggle--on" : ""}`}
          onClick={() => setBarMode(m)}
        >
          <Icon name={icons[m]} size={16} />
        </button>
      ))}
    </div>
  );
}
