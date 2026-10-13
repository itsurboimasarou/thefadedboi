import { useState } from "react";
import Icon from "../ui/Icons";
import useHideOnScrollDown from "@/lib/functions/useHideOnScrollDown";
import useBetweenBlocks from "@/lib/functions/useBetweenBlocks";
import { useLocalized } from "@/lib/i18n";
import { galleryModeUi as ui } from "@/lib/ui-strings";

export type GalleryMode = "still" | "motion";

export default function GalleryModeSwitch({
  mode,
  onChange,
}: {
  mode: GalleryMode;
  onChange: (mode: GalleryMode) => void;
}) {
  const t = useLocalized(ui);
  const hidden = useHideOnScrollDown();
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const between = useBetweenBlocks(el, "top");
  const sides: { key: GalleryMode; icon: string; label: string }[] = [
    { key: "still", icon: "album", label: t.still },
    { key: "motion", icon: "reel", label: t.motion },
  ];

  return (
    <div
      ref={setEl}
      className={`mode-switch${hidden ? " mode-switch--hidden" : ""}${between ? " mode-switch--between" : ""}`}
      role="radiogroup"
      aria-label={t.label}
    >
      <span className="mode-switch-knob" data-side={mode} aria-hidden="true" />
      {sides.map((s) => (
        <button
          key={s.key}
          type="button"
          role="radio"
          aria-checked={mode === s.key}
          className={`mode-switch-side${mode === s.key ? " mode-switch-side--on" : ""}`}
          onClick={() => onChange(s.key)}
        >
          <Icon name={s.icon} size={20} weight={mode === s.key ? "Filled" : "Regular"} />
          <span className="mode-switch-label">{s.label}</span>
        </button>
      ))}
    </div>
  );
}
