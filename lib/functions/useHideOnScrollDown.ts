import { useEffect, useState, type RefObject } from "react";
import { appScroller, onAppScroll } from "./appScroller";

const NEAR_TOP = 80;
const HIDE_DELTA = 8;
const SHOW_DELTA = -1;

export default function useHideOnScrollDown(
  enabled = true,
  anchor?: RefObject<Element | null>
): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!enabled) return setHidden(false);
    const at = () => anchor?.current;
    let scroller = appScroller(at());
    let lastY = scroller.scrollTop;
    let raf = 0;
    let pendingEl: HTMLElement | null = null;
    const flush = () => {
      raf = 0;
      const el = pendingEl;
      if (!el) return;
      if (el !== scroller) {
        scroller = el;
        lastY = el.scrollTop;
        return;
      }
      const y = el.scrollTop;
      const delta = y - lastY;
      if (y < NEAR_TOP) setHidden(false);
      else if (delta <= SHOW_DELTA) setHidden(false);
      else if (delta > HIDE_DELTA) setHidden(true);
      lastY = y;
    };
    const off = onAppScroll((el) => {
      pendingEl = el;
      if (!raf) raf = requestAnimationFrame(flush);
    }, at);
    return () => {
      off();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enabled, anchor]);

  return hidden;
}
