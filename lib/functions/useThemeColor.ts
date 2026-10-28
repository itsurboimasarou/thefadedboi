import { useEffect, useState } from "react";

export const DEFAULT_THEME_COLOR = "#6fd6b4";

export function useThemeColor(): string {
  const [color, setColor] = useState(DEFAULT_THEME_COLOR);

  useEffect(() => {
    const root = document.documentElement;
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;color:var(--accent)";
    probe.setAttribute("aria-hidden", "true");
    document.body.append(probe);
    const read = () => setColor(getComputedStyle(probe).color || DEFAULT_THEME_COLOR);
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["style", "class", "data-theme", "data-look", "data-look-colors"] });
    return () => {
      mo.disconnect();
      probe.remove();
    };
  }, []);

  return color;
}
