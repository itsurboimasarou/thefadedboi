import { useLocalized } from "@/lib/i18n";
import { clockUi as ui } from "@/lib/ui-strings";
import { createSetting } from "@/lib/setting";

export type ClockFormat = "24" | "12";

const FORMATS: ClockFormat[] = ["24", "12"];

const formatSetting = createSetting<ClockFormat>({
  key: "clock-format",
  event: "clock-format-change",
  fallback: "24",
  parse: (raw) => (raw === "12" ? "12" : "24"),
});

export const useClockFormat = formatSetting.use;

export default function ClockFormatControl() {
  const t = useLocalized(ui);
  const format = useClockFormat();
  const labels: Record<ClockFormat, string> = { "24": t.h24, "12": t.h12 };

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.clock}>
      {FORMATS.map((f) => (
        <button
          key={f}
          type="button"
          role="radio"
          aria-checked={format === f}
          aria-label={labels[f]}
          data-tip={labels[f]}
          className={`shape-toggle shape-toggle--text${format === f ? " shape-toggle--on" : ""}`}
          onClick={() => formatSetting.set(f)}
        >
          {f}
        </button>
      ))}
    </div>
  );
}
