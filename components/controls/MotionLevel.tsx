import { useState } from "react";
import Icon from "../ui/Icons";
import { useLiteMode } from "./LiteMode";
import { useLocalized } from "@/lib/i18n";
import { motionLevelUi as ui } from "@/lib/ui-strings";
import { MOTION_LEVELS, setMotionLevel, useMotionLevel, type MotionLevel } from "@/lib/motion";

export const MOTION_ICONS: Record<MotionLevel, string> = { fluid: "spark", balanced: "bolt", basic: "leaf" };

const NOTES = { fluid: "fluidNote", balanced: "balancedNote", basic: "basicNote" } as const;

export default function MotionLevelControl() {
  const t = useLocalized(ui);
  const { level, suggested } = useMotionLevel();
  const lite = useLiteMode();
  const shown: MotionLevel = lite ? "basic" : level;

  return (
    <div className="shape-control" role="radiogroup" aria-label={t.title}>
      {MOTION_LEVELS.map((o) => {
        const on = shown === o;
        const label = o === suggested ? `${t[o]} · ${t.recommended}` : t[o];
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            data-tip={label}
            disabled={lite && o !== "basic"}
            className={`shape-toggle${on ? " shape-toggle--on" : ""}`}
            onClick={() => setMotionLevel(o)}
          >
            <Icon name={MOTION_ICONS[o]} size={16} weight={on ? "Filled" : "Regular"} />
          </button>
        );
      })}
    </div>
  );
}

export function MotionLevelChoice() {
  const t = useLocalized(ui);
  const { level, suggested } = useMotionLevel();
  const lite = useLiteMode();
  const [plays, setPlays] = useState(0);

  return (
    <>
      <div className="motion-choice" role="radiogroup" aria-label={t.title}>
        {MOTION_LEVELS.map((o) => {
          const on = level === o;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={on}
              className="motion-option"
              onClick={() => {
                setMotionLevel(o);
                setPlays((n) => n + 1);
              }}
            >
              <span
                key={on ? plays : -1}
                className={`motion-demo motion-demo--${o}${on && plays ? " motion-demo--play" : ""}`}
                aria-hidden="true"
              >
                <span className="motion-demo-win" />
                <span className="motion-demo-icon" />
              </span>
              <span className="motion-option-name">
                {t[o]}
                {o === suggested && <span className="motion-option-tag">{t.recommended}</span>}
              </span>
              <span className="motion-option-note">{t[NOTES[o]]}</span>
            </button>
          );
        })}
      </div>
      {lite && <p className="setup-note motion-lite-note">{t.liteOn}</p>}
    </>
  );
}
