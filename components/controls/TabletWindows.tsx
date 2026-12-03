import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { tabletUi as ui } from "@/lib/ui-strings";
import { setTabletWindows, useTabletWindows } from "@/lib/functions/useWindowed";

export default function TabletWindowsControl() {
  const t = useLocalized(ui);
  const on = useTabletWindows();
  const options: { value: boolean; icon: string; label: string }[] = [
    { value: true, icon: "os", label: t.windows },
    { value: false, icon: "fullscreen", label: t.fullScreen },
  ];

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.title}>
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          role="radio"
          aria-checked={on === o.value}
          aria-label={o.label}
          data-tip={o.label}
          className={`shape-toggle${on === o.value ? " shape-toggle--on" : ""}`}
          onClick={() => setTabletWindows(o.value)}
        >
          <Icon name={o.icon} size={16} weight={on === o.value ? "Filled" : "Regular"} />
        </button>
      ))}
    </div>
  );
}
