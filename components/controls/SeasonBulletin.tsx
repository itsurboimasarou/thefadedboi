import { useEffect, useRef, useState, type CSSProperties } from "react";
import Icon from "../ui/Icons";
import { applyLook } from "./ThemeSwitch";
import { themes } from "@/lib/configs/themes.config";
import { inSeasonNow, seasonRun, useLook } from "@/lib/look";
import { useLocalized } from "@/lib/i18n";
import { seasonUi as ui } from "@/lib/ui-strings";
import type { ThemeDef } from "@/lib/types";

const CONFIRM_MS = 2800;
const OUT_MS = 220;

const skipKey = (theme: ThemeDef) => `season-skip-${theme.id}`;
export const SEASON_OFF_KEY = "season-bulletin-off";

function off() {
  try {
    return localStorage.getItem(SEASON_OFF_KEY) === "1";
  } catch {
    return true;
  }
}

function skipped(theme: ThemeDef) {
  try {
    return localStorage.getItem(skipKey(theme)) === String(seasonRun(theme));
  } catch {
    return false;
  }
}

export default function SeasonBulletin() {
  const t = useLocalized(ui);
  const look = useLook();
  const [theme, setTheme] = useState<ThemeDef | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    setTheme(off() ? null : themes.find((th) => th.id !== look && inSeasonNow(th) && !skipped(th)) ?? null);
    setLeaving(false);
  }, [look]);

  useEffect(() => {
    if (!confirmed) return;
    let out = 0;
    const hold = window.setTimeout(() => {
      setLeaving(true);
      out = window.setTimeout(() => setTheme(null), OUT_MS);
    }, CONFIRM_MS);
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(out);
    };
  }, [confirmed]);

  if (!theme) return null;

  const close = (then: () => void) => {
    setLeaving(true);
    window.setTimeout(then, OUT_MS);
  };
  const settle = () => {
    try {
      localStorage.setItem(skipKey(theme), String(seasonRun(theme)));
    } catch {}
  };
  const apply = () =>
    close(() => {
      settle();
      applyLook(theme.id);
    });
  const skip = () =>
    close(() => {
      settle();
      setTheme(null);
    });
  const never = () => {
    try {
      localStorage.setItem(SEASON_OFF_KEY, "1");
    } catch {}
    setHeight(barRef.current?.offsetHeight ?? 0);
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <div
        className={`season-bulletin season-bulletin--done${leaving ? " season-bulletin--out" : ""}`}
        style={height ? ({ "--season-h": `${height}px` } as CSSProperties) : undefined}
        role="status"
      >
        <span className="season-bulletin-lead season-bulletin-confirm">
          <Icon name="check" size={16} className="season-bulletin-icon" />
          <p className="season-bulletin-text">{t.confirm}</p>
        </span>
      </div>
    );
  }

  return (
    <div ref={barRef} className={`season-bulletin${leaving ? " season-bulletin--out" : ""}`} role="status">
      <span className="season-bulletin-lead">
        <Icon name="calendar" size={16} className="season-bulletin-icon" />
        <p className="season-bulletin-text">
          <strong>{theme.name}</strong> {t.inSeason} <span className="season-bulletin-ask">{t.ask}</span>
        </p>
      </span>
      <button type="button" className="btn btn--small season-bulletin-apply" onClick={apply}>
        {t.apply}
      </button>
      <button type="button" className="text-btn season-bulletin-never" onClick={never}>
        {t.never}
      </button>
      <button type="button" className="season-bulletin-close" aria-label={t.notNow} data-tip={t.notNow} data-tip-pos="down" onClick={skip}>
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
