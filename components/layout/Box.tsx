import { useId, useState, type ReactNode } from "react";
import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { boxUi as ui } from "@/lib/ui-strings";

export type BoxVariant = "window" | "section" | "menu";

export default function Box({
  variant = "window",
  collapsible = true,
  icon,
  title,
  control,
  id,
  className,
  children,
}: {
  variant?: BoxVariant;
  collapsible?: boolean;
  icon?: string;
  title?: string;
  control?: ReactNode;
  id?: string;
  className?: string;
  children?: ReactNode;
}) {
  if (variant === "menu") {
    return (
      <nav id={id} className={`box box--menu${className ? ` ${className}` : ""}`} aria-label={title}>
        <div className="box-menu-inner">
          {title && (
            <p className="box-heading">
              {icon && <Icon name={icon} size={16} />}
              <span className="box-title">{title}</span>
            </p>
          )}
          <div className="box-menu-items">{children}</div>
        </div>
      </nav>
    );
  }

  if (variant === "section") {
    return (
      <section id={id} className={`box box--section${control ? " box--has-control" : ""}${className ? ` ${className}` : ""}`}>
        {title && (
          <div className="box-heading">
            {icon && <Icon name={icon} size={18} />}
            <h2 className="box-title">{title}</h2>
            <span className="box-rule" aria-hidden="true" />
            {control && <div className="box-control">{control}</div>}
          </div>
        )}
        <div className="box-body">{children}</div>
      </section>
    );
  }

  return (
    <WindowBox id={id} icon={icon} title={title} control={control} collapsible={collapsible} className={className}>
      {children}
    </WindowBox>
  );
}

function WindowBox({
  collapsible,
  icon,
  title,
  control,
  id,
  className,
  children,
}: {
  collapsible: boolean;
  icon?: string;
  title?: string;
  control?: ReactNode;
  id?: string;
  className?: string;
  children?: ReactNode;
}) {
  const t = useLocalized(ui);
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  const label = open ? t.collapse : t.expand;

  return (
    <section
      id={id}
      className={`glass box box--window${control ? " box--has-control" : ""}${collapsible && !open ? " box--collapsed" : ""}${className ? ` ${className}` : ""}`}
    >
      <div className="box-head">
        {icon && <Icon name={icon} size={18} />}
        <h2 className="box-title">{title}</h2>
        {control && <div className="box-control">{control}</div>}
        {collapsible && (
          <button
            type="button"
            className="box-toggle"
            aria-expanded={open}
            aria-controls={bodyId}
            aria-label={label}
            data-tip={label}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M3 8h10" />
              <path className="box-toggle-bar" d="M8 3v10" />
            </svg>
          </button>
        )}
      </div>
      {collapsible ? (
        <div className="box-fold">
          <div className="box-clip" id={bodyId} inert={!open}>
            <div className="box-body">{children}</div>
          </div>
        </div>
      ) : (
        <div className="box-body">{children}</div>
      )}
    </section>
  );
}
