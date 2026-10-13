import Icon from "../ui/Icons";
import { openPerfDialog } from "../content/PerfDialog";
import { PERF_ICONS, usePerf, type PerfStatus } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { perfUi as ui } from "@/lib/ui-strings";

export default function PerfIndicator({
  variant,
  passive = false,
}: {
  variant: "icon" | "pill";
  /* Shows the status and nothing more: no dialog, no tip. */
  passive?: boolean;
}) {
  const t = useLocalized(ui);
  const { status } = usePerf();
  const labels: Record<PerfStatus, string> = { good: t.good, fine: t.fine, overloaded: t.overloaded };
  const tip = `${t.label}: ${labels[status]}`;

  if (passive) {
    return (
      <span
        className={`perf perf--${variant} perf--${status}`}
        role="img"
        aria-label={`${t.label}: ${labels[status]}`}
      >
        <Icon name={PERF_ICONS[status]} size={variant === "icon" ? 18 : 14} />
        {variant === "pill" && <span className="perf-label">{labels[status]}</span>}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`perf perf--${variant} perf--${status}`}
      onClick={openPerfDialog}
      aria-haspopup="dialog"
      aria-label={`${t.label}: ${labels[status]}`}
      data-tip={tip}
    >
      <Icon name={PERF_ICONS[status]} size={variant === "icon" ? 18 : 14} weight="Regular" className="perf-glyph--rest" />
      <Icon name={PERF_ICONS[status]} size={variant === "icon" ? 18 : 14} className="perf-glyph--hover" />
      {variant === "pill" && <span className="perf-label">{labels[status]}</span>}
    </button>
  );
}
