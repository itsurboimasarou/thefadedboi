import { useEffect, useState } from "react";
import { useClockFormat } from "../controls/ClockFormat";
import { toggleControlPanel, usePanelView } from "@/lib/panels";
import { useLocalized } from "@/lib/i18n";
import { controlPanelUi as ui } from "@/lib/ui-strings";

export default function StatusClock({ passive = false }: { passive?: boolean }) {
  const t = useLocalized(ui);
  const open = usePanelView() === "controls";
  const format = useClockFormat();
  const [time, setTime] = useState("--:--:--");
  const [h24, mm, ss] = time.split(":");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    let id: ReturnType<typeof setInterval> | null = null;
    const tick = () => setTime(fmt.format(new Date()));

    const start = () => {
      if (id !== null) return;
      tick();
      id = setInterval(tick, 1000);
    };
    const stop = () => {
      if (id === null) return;
      clearInterval(id);
      id = null;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // The tick is kept in 24-hour form; 12-hour is only how it is shown.
  const hour = Number(h24);
  const twelve = format === "12" && Number.isFinite(hour);
  const hh = twelve ? String(hour % 12 || 12) : h24;
  const period = twelve ? (hour >= 12 ? "pm" : "am") : null;

  const digits = (
    <span className="status-clock-time" suppressHydrationWarning>
      <span className="status-clock-hh">{hh}</span>
      <span className="status-clock-sep">:</span>
      <span className="status-clock-mm">{mm}</span>
      <span className="status-clock-sep status-clock-sep--ss">:</span>
      <span className="status-clock-ss">{ss}</span>
      {period && <span className="status-clock-period">{period}</span>}
    </span>
  );

  if (passive) return <span className="status-clock status-clock--passive">{digits}</span>;

  const label = open ? t.closeControls : t.controls;
  return (
    <button
      type="button"
      className={`status-clock${open ? " status-clock--open" : ""}`}
      onClick={toggleControlPanel}
      aria-expanded={open}
      aria-controls="control-panel"
      aria-label={label}
      data-tip={label}
    >
      {digits}
    </button>
  );
}
