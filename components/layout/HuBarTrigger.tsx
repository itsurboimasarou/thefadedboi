import { toggleCustomPanel, usePanelView } from "@/lib/panels";
import { useCompact } from "@/lib/functions/useHuBarFit";
import { siteName } from "@/lib/configs/site.config";
import { useLocalized } from "@/lib/i18n";
import { hubarTriggerUi as ui } from "@/lib/ui-strings";

export default function HuBarTrigger() {
  const view = usePanelView();
  const compact = useCompact();
  const open = compact ? view !== "none" : view === "customize";
  const t = useLocalized(ui);
  const label = open ? t.close : t.open;

  return (
    <button
      type="button"
      className={`hubar-trigger${open ? " hubar-trigger--open" : ""}`}
      onClick={toggleCustomPanel}
      aria-expanded={open}
      aria-controls="custom-panel"
      aria-label={label}
      data-tip={label}
    >
      <span className="logo-mark" role="img" aria-label={siteName} />
    </button>
  );
}
