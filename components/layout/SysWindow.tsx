import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import Icon from "../ui/Icons";
import { useLocalized } from "@/lib/i18n";
import { appWindowUi as ui } from "@/lib/ui-strings";
import { useWindowed } from "@/lib/functions/useWindowed";

const INTERACTIVE = "button, a, input, select, textarea, [role='radiogroup'], [role='tablist']";
const DRAG_SLOP = 4;
const KEEP_X = 120;
const KEEP_Y = 56;

export default function SysWindow({
  icon,
  title,
  onClose,
  closable = true,
  modal,
  fixed,
  className,
  actions,
  footer,
  children,
}: {
  icon: string;
  title: string;
  onClose: () => void;
  closable?: boolean;
  modal?: boolean;
  fixed?: boolean;
  className?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const t = useLocalized(ui);
  const windowed = useWindowed();
  const winRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    id: number;
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    nx: number;
    ny: number;
    box: DOMRect;
    active: boolean;
    raf: number;
  } | null>(null);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const closableRef = useRef(closable);
  closableRef.current = closable;
  useEffect(() => {
    winRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closableRef.current) closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (drag.current?.raf) cancelAnimationFrame(drag.current.raf);
    };
  }, []);

  useEffect(() => {
    if (!windowed) setShift({ x: 0, y: 0 });
  }, [windowed]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const win = winRef.current;
    if (!win || !windowed || fixed || e.button !== 0 || (e.target as Element).closest(INTERACTIVE)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: shift.x,
      oy: shift.y,
      nx: shift.x,
      ny: shift.y,
      box: win.getBoundingClientRect(),
      active: false,
      raf: 0,
    };
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const win = winRef.current;
    if (!d || !win || e.pointerId !== d.id) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.active) {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return;
      d.active = true;
      setDragging(true);
    }
    const mx = Math.min(Math.max(dx, KEEP_X - d.box.right), window.innerWidth - KEEP_X - d.box.left);
    const my = Math.min(Math.max(dy, -d.box.top), window.innerHeight - KEEP_Y - d.box.top);
    d.nx = Math.round(d.ox + mx);
    d.ny = Math.round(d.oy + my);
    if (!d.raf) {
      d.raf = requestAnimationFrame(() => {
        d.raf = 0;
        win.style.setProperty("--sys-x", `${d.nx}px`);
        win.style.setProperty("--sys-y", `${d.ny}px`);
      });
    }
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const win = winRef.current;
    if (!d || e.pointerId !== d.id) return;
    if (d.raf) cancelAnimationFrame(d.raf);
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(d.id)) e.currentTarget.releasePointerCapture(d.id);
    if (!d.active || !win) return;
    win.style.setProperty("--sys-x", `${d.nx}px`);
    win.style.setProperty("--sys-y", `${d.ny}px`);
    setDragging(false);
    setShift({ x: d.nx, y: d.ny });
  };

  return (
    <>
      {modal && <div className="sys-backdrop" aria-hidden="true" />}
      <section
        ref={winRef}
        className={`sys-window${fixed ? " sys-window--fixed" : ""}${dragging ? " sys-window--dragging" : ""}${className ? ` ${className}` : ""}`}
        role="dialog"
        aria-modal={modal || undefined}
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ "--sys-x": `${shift.x}px`, "--sys-y": `${shift.y}px` } as React.CSSProperties}
      >
        <div
          className="app-bar sys-bar"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onLostPointerCapture={onUp}
          onDragStart={(e) => e.preventDefault()}
        >
          <div className="app-bar-row">
            <div className="app-bar-id">
              <span className="app-bar-icon" aria-hidden="true">
                <Icon name={icon} size={17} weight="Filled" />
              </span>
              <span className="app-bar-names">
                <span className="app-bar-name" id={titleId}>{title}</span>
              </span>
            </div>
            {(actions || closable) && (
              <div className="app-bar-actions">
                {actions}
                {closable && (
                  <button
                    type="button"
                    className="app-bar-btn app-bar-btn--close"
                    aria-label={t.close}
                    data-tip={t.close}
                    onClick={onClose}
                  >
                    <Icon name="close" size={16} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="sys-body">{children}</div>
        {footer && <div className="sys-foot">{footer}</div>}
      </section>
    </>
  );
}
