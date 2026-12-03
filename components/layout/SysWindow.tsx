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
  modal,
  fixed,
  className,
  footer,
  children,
}: {
  icon: string;
  title: string;
  onClose: () => void;
  modal?: boolean;
  fixed?: boolean;
  className?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const t = useLocalized(ui);
  const windowed = useWindowed();
  const winRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number; box: DOMRect; active: boolean } | null>(null);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    winRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!windowed) setShift({ x: 0, y: 0 });
  }, [windowed]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const win = winRef.current;
    if (!win || !windowed || fixed || e.button !== 0 || (e.target as Element).closest(INTERACTIVE)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: shift.x, oy: shift.y, box: win.getBoundingClientRect(), active: false };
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
    win.style.setProperty("--sys-x", `${Math.round(d.ox + mx)}px`);
    win.style.setProperty("--sys-y", `${Math.round(d.oy + my)}px`);
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const win = winRef.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(d.id)) e.currentTarget.releasePointerCapture(d.id);
    if (!d.active || !win) return;
    setDragging(false);
    setShift({
      x: parseFloat(win.style.getPropertyValue("--sys-x")) || 0,
      y: parseFloat(win.style.getPropertyValue("--sys-y")) || 0,
    });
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
            <div className="app-bar-actions">
              <button
                type="button"
                className="app-bar-btn app-bar-btn--close"
                aria-label={t.close}
                data-tip={t.close}
                onClick={onClose}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          </div>
        </div>
        <div className="sys-body">{children}</div>
        {footer && <div className="sys-foot">{footer}</div>}
      </section>
    </>
  );
}
