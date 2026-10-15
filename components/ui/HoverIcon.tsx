import { useEffect, useRef } from "react";
import type { ThemeIcon, ThemeIconHandle } from "@/lib/types";

const HOST = "a, button, summary, label, [role='button'], [role='tab'], [role='switch'], [role='option']";

export default function HoverIcon({ icon: Glyph, size }: { icon: ThemeIcon; size?: number | string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const handle = useRef<ThemeIconHandle>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const host = el.closest<HTMLElement>(HOST) ?? el;
    const start = () => handle.current?.startAnimation();
    const stop = () => handle.current?.stopAnimation();
    host.addEventListener("pointerenter", start);
    host.addEventListener("pointerleave", stop);
    host.addEventListener("focusin", start);
    host.addEventListener("focusout", stop);
    return () => {
      host.removeEventListener("pointerenter", start);
      host.removeEventListener("pointerleave", stop);
      host.removeEventListener("focusin", start);
      host.removeEventListener("focusout", stop);
    };
  }, []);

  return (
    <span ref={wrap} className="icn-themed" aria-hidden="true">
      <Glyph ref={handle} size={size} />
    </span>
  );
}
