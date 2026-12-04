import { useSyncExternalStore } from "react";
import type { StatusConfig, StatusState } from "@/lib/types";

const hourIn = (tz: string): number =>
  parseInt(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", hourCycle: "h23" })
    .format(new Date()), 10);

const resolve = (cfg: Omit<StatusConfig, "labels">): StatusState => {
  if (cfg.override) return cfg.override;
  const hr = hourIn(cfg.timezone);
  const hit = cfg.schedule.find(({ from, to }) =>
    from < to ? hr >= from && hr < to : hr >= from || hr < to
  );
  return hit?.state ?? "offline";
};

const everyMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
};

export function useLiveStatus(cfg: Omit<StatusConfig, "labels">): StatusState {
  return useSyncExternalStore(
    everyMinute,
    () => resolve(cfg),
    () => cfg.override ?? "online"
  );
}

export const StatusDot = ({ state }: { state: StatusState }) => (
  <span className={`status-dot status-dot--${state}`} aria-hidden="true" />
);
