import { useEffect, type RefObject } from "react";
import { isCompact } from "./useHuBarFit";

const MIN_ZOOM = 0.6;

export const displayZoom = () => {
  if (isCompact()) return 1;
  const display = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  if (display <= 1) return Math.max(1, 0.56 + 0.5 * display);
  return Math.min(1.16, 1.06 + 0.1 * (display - 1));
};

export function usePanelFit(
  panelRef: RefObject<HTMLElement | null>,
  scrollRef: RefObject<HTMLElement | null>,
  minHeight = Infinity,
  baseZoom?: () => number,
  open = true
) {
  useEffect(() => {
    const panel = panelRef.current;
    return () => {
      panel?.style.removeProperty("--panel-zoom");
    };
  }, [panelRef]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !open) return;
    let zoom = parseFloat(panel.style.getPropertyValue("--panel-zoom")) || 1;
    let queued = 0;
    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(fit);
    };
    const observed = new WeakSet<Element>();
    const ro = new ResizeObserver(schedule);
    const watch = (el: Element) => {
      if (observed.has(el)) return;
      observed.add(el);
      ro.observe(el);
    };

    function fit() {
      queued = 0;
      if (!panel) return;
      const scroller = scrollRef.current;
      if (scroller?.classList.contains("panel-views--sliding")) return;
      watch(panel);
      if (scroller) {
        watch(scroller);
        for (const el of scroller.children) watch(el);
      }

      const avail = parseFloat(getComputedStyle(panel).maxHeight) * zoom;
      if (!Number.isFinite(avail) || avail <= 0) return;
      const natural =
        panel.offsetHeight + (scroller ? scroller.scrollHeight - scroller.clientHeight : 0);
      const limit = Math.min(natural, minHeight);
      const widest = (window.innerWidth - 32) / (panel.offsetWidth || 1);
      const wanted = Math.min(baseZoom ? baseZoom() : 1, Math.max(1, widest));
      const next =
        Math.round(Math.max(MIN_ZOOM, Math.min(wanted, avail / limit)) * 1000) / 1000;
      if (next === zoom) return;
      zoom = next;
      if (zoom === 1) panel.style.removeProperty("--panel-zoom");
      else panel.style.setProperty("--panel-zoom", String(zoom));
    }

    fit();
    window.addEventListener("resize", schedule, { passive: true });
    const mo = new MutationObserver(schedule);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class", "data-bar-mode"],
    });
    return () => {
      if (queued) cancelAnimationFrame(queued);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [panelRef, scrollRef, minHeight, baseZoom, open]);
}
