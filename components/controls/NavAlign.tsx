import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { navAlignUi as ui } from "@/lib/ui-strings";
import { createSetting } from "@/lib/setting";

export type NavAlign = "left" | "center" | "right";

const ALIGNS: NavAlign[] = ["left", "center", "right"];

const alignSetting = createSetting<NavAlign>({
  key: "nav-align",
  event: "nav-align-change",
  fallback: "center",
  parse: (raw) => (ALIGNS.includes(raw as NavAlign) ? (raw as NavAlign) : "center"),
});

export const useNavAlign = alignSetting.use;

const icons: Record<NavAlign, string> = {
  left: "chevronLeft",
  center: "dot",
  right: "chevronRight",
};

export default function NavAlignControl() {
  const t = useLocalized(ui);
  const align = useNavAlign();
  const labels: Record<NavAlign, string> = { left: t.left, center: t.center, right: t.right };

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.align}>
      {ALIGNS.map((a) => (
        <button
          key={a}
          type="button"
          role="radio"
          aria-checked={align === a}
          aria-label={labels[a]}
          data-tip={labels[a]}
          className={`shape-toggle${align === a ? " shape-toggle--on" : ""}`}
          onClick={() => alignSetting.set(a)}
        >
          <Icon name={icons[a]} size={16} />
        </button>
      ))}
    </div>
  );
}
