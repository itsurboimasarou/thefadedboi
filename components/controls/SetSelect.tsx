import { useEffect, useRef, useState } from "react";
import Icon from "../ui/Icons";
import { useIsoLayoutEffect } from "@/lib/functions/useIsoLayoutEffect";

const GAP = 6;
const EDGE = 8;

export interface SelectOption<T extends string> {
  key: T;
  label: string;
  icon?: string;
  trailing?: string;
  disabled?: boolean;
}

interface SetSelectProps<T extends string> {
  value: T;
  options: ReadonlyArray<SelectOption<T>>;
  onPick: (key: T) => void;
  label: string;
}

export default function SetSelect<T extends string>({
  value,
  options,
  onPick,
  label,
}: SetSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useIsoLayoutEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const btn = btnRef.current;
    if (!menu || !btn || typeof menu.showPopover !== "function") return;
    menu.showPopover();

    const r = btn.getBoundingClientRect();
    const k = r.width / (btn.offsetWidth || r.width) || 1;
    const h = menu.offsetHeight * k;
    const fitsBelow = r.bottom + GAP + h <= window.innerHeight - EDGE;
    const fitsAbove = r.top - GAP - h >= EDGE;
    const top = fitsBelow || !fitsAbove ? r.bottom + GAP : r.top - GAP - h;
    menu.style.left = `${r.left}px`;
    menu.style.top = `${top}px`;
    menu.style.width = `${btn.offsetWidth}px`;
    menu.style.scale = String(k);

    const onScroll = (e: Event) => {
      if (!(e.target instanceof Node && menu.contains(e.target))) setOpen(false);
    };
    const onResize = () => setOpen(false);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = options.find((o) => o.key === value);

  const pick = (o: SelectOption<T>) => {
    if (o.disabled) return;
    onPick(o.key);
    setOpen(false);
  };

  return (
    <div className="set-select-wrap" ref={ref}>
      <button
        type="button"
        className="set-select-btn"
        ref={btnRef}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.label ?? ""}`}
      >
        <span className="set-select-current">
          {current?.icon && <Icon name={current.icon} size={16} />}
          {current?.label}
        </span>
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <ul className="set-menu" role="listbox" aria-label={label} ref={menuRef} {...{ popover: "manual" }}>
          {options.map((o) => (
            <li key={o.key}>
              <button
                type="button"
                role="option"
                aria-selected={o.key === value}
                aria-disabled={o.disabled || undefined}
                disabled={o.disabled}
                className={`set-option${o.key === value ? " set-option--on" : ""}`}
                onClick={() => pick(o)}
              >
                {o.icon && <Icon name={o.icon} size={16} />}
                {o.label}
                {o.trailing && <Icon name={o.trailing} size={14} className="set-option-trailing" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
