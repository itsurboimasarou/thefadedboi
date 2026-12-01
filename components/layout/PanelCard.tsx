import type { ReactNode } from "react";
import Icon from "../ui/Icons";

export default function PanelCard({
  icon,
  title,
  tip,
  tipLabel,
  control,
  off,
  children,
}: {
  icon: string;
  title: string;
  tip?: string;
  tipLabel?: string;
  control?: ReactNode;
  off?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={`cz-card${off ? " cz-card--off" : ""}`}>
      <div className="cz-card-head">
        <span className="cz-card-icon" aria-hidden="true">
          <Icon name={icon} size={15} />
        </span>
        <h3 className="cz-card-title">{title}</h3>
        {tip && (
          <span className="info-tip" tabIndex={0} aria-label={tipLabel} data-tip={tip}>
            <Icon name="infoFilled" size={17} />
          </span>
        )}
        {control && <div className="cz-card-control">{control}</div>}
      </div>
      {children && <div className="cz-card-body">{children}</div>}
    </section>
  );
}
