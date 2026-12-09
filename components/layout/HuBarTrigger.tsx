import { toggleLauncher, usePanelView } from "@/lib/panels";
import { preloadLauncher } from "@/lib/preload";
import { siteName } from "@/lib/configs/site.config";
import { useLocalized } from "@/lib/i18n";
import { hubarTriggerUi as ui } from "@/lib/ui-strings";

export default function HuBarTrigger() {
  const open = usePanelView() === "launcher";
  const t = useLocalized(ui);
  const label = open ? t.close : t.open;

  return (
    <button
      type="button"
      className={`hubar-trigger${open ? " hubar-trigger--open" : ""}`}
      onPointerEnter={() => void preloadLauncher()}
      onTouchStart={() => void preloadLauncher()}
      onFocus={() => void preloadLauncher()}
      onClick={() => toggleLauncher()}
      aria-expanded={open}
      aria-controls="launcher-panel"
      aria-label={label}
      data-tip={label}
    >
      <span className="logo-mark" role="img" aria-label={siteName} />
    </button>
  );
}
