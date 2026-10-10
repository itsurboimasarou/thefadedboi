import { toggleControlPanel } from "./ControlPanel";
import { siteName } from "@/lib/configs/site.config";
import { useLocalized } from "@/lib/i18n";
import { hubarTriggerUi as ui } from "@/lib/ui-strings";

export default function HuBarTrigger({ open }: { open: boolean }) {
  const t = useLocalized(ui);
  const label = open ? t.close : t.open;

  return (
    <button
      type="button"
      className={`hubar-trigger${open ? " hubar-trigger--open" : ""}`}
      onClick={toggleControlPanel}
      aria-expanded={open}
      aria-controls="control-panel"
      aria-label={label}
      data-tip={label}
    >
      <span className="logo-mark" role="img" aria-label={siteName} />
    </button>
  );
}
