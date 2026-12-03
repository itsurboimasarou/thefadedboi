import { useCallback, useEffect, useRef, useState } from "react";
import { appScroller, offsetWithin, onAppScroll, scrollerBox } from "./appScroller";

const SETTLE_MS = 140;

export default function useSectionSpy(ids: string[]): [string | undefined, (id: string) => void] {
  const [current, setCurrent] = useState<string | undefined>(ids[0]);
  const heading = useRef<string | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const key = ids.join("|");

  useEffect(() => {
    let frame = 0;
    const anchor = () => document.getElementById(ids[0]);
    const measure = () => {
      frame = 0;
      if (heading.current) return;
      const scroller = appScroller(anchor());
      const view = scrollerBox(scroller);
      let found = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        if (el.getBoundingClientRect().top - view.top - margin <= 24) found = id;
      }
      if (scroller.clientHeight + scroller.scrollTop >= scroller.scrollHeight - 2) found = ids[ids.length - 1];
      setCurrent(found);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    const off = onAppScroll(() => {
      if (heading.current) {
        clearTimeout(settle.current);
        settle.current = setTimeout(() => {
          heading.current = null;
          schedule();
        }, SETTLE_MS);
      }
      schedule();
    }, anchor);
    window.addEventListener("resize", schedule);
    return () => {
      off();
      cancelAnimationFrame(frame);
      clearTimeout(settle.current);
      window.removeEventListener("resize", schedule);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const go = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const scroller = appScroller(el);
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const top = Math.max(0, offsetWithin(el, scroller) - margin);
    const calm =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("lite-mode");
    heading.current = id;
    setCurrent(id);
    clearTimeout(settle.current);
    settle.current = setTimeout(() => (heading.current = null), calm ? 0 : 900);
    scroller.scrollTo({ top, behavior: calm ? "instant" : "smooth" });
  }, []);

  return [current, go];
}
