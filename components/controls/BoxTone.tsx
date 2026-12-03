import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { boxToneUi as ui } from "@/lib/ui-strings";
import { createSetting } from "@/lib/setting";

export type BoxTone = "darken" | "lighten";

const TONES: BoxTone[] = ["darken", "lighten"];

export const BOX_TONE_KEY = "box-tone";

const toneSetting = createSetting<BoxTone>({
  key: BOX_TONE_KEY,
  event: "box-tone-change",
  fallback: "darken",
  parse: (raw) => (raw === "lighten" ? "lighten" : "darken"),
  serialize: (v) => (v === "lighten" ? v : null),
  apply: (v) => {
    document.documentElement.dataset.boxTone = v;
  },
});

const icons: Record<BoxTone, string> = { darken: "moon", lighten: "sun" };

export default function BoxToneControl() {
  const t = useLocalized(ui);
  const tone = toneSetting.use();

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.title}>
      {TONES.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={tone === v}
          aria-label={t[v]}
          data-tip={t[v]}
          className={`shape-toggle${tone === v ? " shape-toggle--on" : ""}`}
          onClick={() => toneSetting.set(v)}
        >
          <Icon name={icons[v]} size={16} />
        </button>
      ))}
    </div>
  );
}
