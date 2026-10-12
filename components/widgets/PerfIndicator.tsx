import Icon from "../ui/Icons";
import { openPerfDialog } from "../content/PerfDialog";
import { PERF_ICONS, usePerf, type PerfStatus } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { perfUi as ui } from "@/lib/ui-strings";

export default function PerfIndicator({ variant }: { variant: "icon" | "pill" }) {
  const t = useLocalized(ui);
  const { status } = usePerf();
  const labels: Record<PerfStatus, string> = { good: t.good, fine: t.fine, overloaded: t.overloaded };
  const tip = `${t.label}: ${labels[status]}`;

  return (
    <button
      type="button"
      className={`perf perf--${variant} perf--${status}`}
      onClick={openPerfDialog}
      aria-haspopup="dialog"
      aria-label={`${t.label}: ${labels[status]}`}
      data-tip={tip}
    >
      <Icon name={PERF_ICONS[status]} size={variant === "icon" ? 18 : 14} />
      {variant === "pill" && <span className="perf-label">{labels[status]}</span>}
    </button>
  );
}
