import { useLiveStatus, StatusDot } from "./LiveStatus";
import { home as homeConfig, homeStatus } from "@/lib/configs/home.config";
import { useLocalized } from "@/lib/i18n";

export default function StatusBadge({
  tip = false,
  expanded = false,
}: {
  tip?: boolean;
  expanded?: boolean;
}) {
  const home = useLocalized(homeConfig);
  const state = useLiveStatus(homeStatus);
  const label = home.statusLabels[state];

  return (
    <span
      className={`hubar-status${expanded ? " hubar-status--expanded" : ""}${tip ? " hubar-status--tip" : ""}`}
      role="img"
      tabIndex={expanded ? undefined : 0}
      aria-label={label}
      data-tip={tip ? label : undefined}
    >
      <StatusDot state={state} />
      <span className="hubar-status-reveal" aria-hidden="true">
        <span className="hubar-status-clip">
          <span className="hubar-status-label">{label}</span>
        </span>
      </span>
    </span>
  );
}
