import { useId, useState, type ReactNode } from "react";
import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { boxUi as ui } from "@/lib/ui-strings";

export default function Box({
  icon,
  title,
  control,
  children,
}: {
  icon: string;
  title: string;
  control?: ReactNode;
  children?: ReactNode;
}) {
  const t = useLocalized(ui);
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  const label = open ? t.collapse : t.expand;

  return (
    <section className={`glass box${control ? " box--has-control" : ""}${open ? "" : " box--collapsed"}`}>
      <div className="box-head">
        <Icon name={icon} size={18} />
        <h2 className="box-title">{title}</h2>
        {control && <div className="box-control">{control}</div>}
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
      </div>
      <div className="box-fold">
        <div className="box-clip" id={bodyId} inert={!open}>
          <div className="box-body">{children}</div>
        </div>
      </div>
    </section>
  );
}
