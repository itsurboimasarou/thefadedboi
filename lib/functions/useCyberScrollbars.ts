import { useEffect } from "react";
import { useLook } from "@/lib/look";

const SB_W = 15;
const MIN_THUMB = 26;

const SCROLLER_SEL = [
  "html.windowed .app-body",
  ".sys-body",
  ".launcher-scroll",
  ".dialog-scroll",
  ".changelog-body",
  ".player-album-menu",
  ".player-track-list",
  ".panel-scroll",
  ".panel-views[data-capped]",
  ".logo-grid",
  ".cz-body",
  "html.no-scroll .main",
  ".cert-grid-scroll",
  ".gallery-timeline-rail",
  ".gallery-filter-submenu",
  ".motion-box--browse .motion-strip",
].join(",");

interface Track {
  el: HTMLElement;
  host: HTMLElement;
  rail: HTMLDivElement;
  thumb: HTMLDivElement;
  addedHostPos: boolean;
  basePr: number;
  padded: boolean;
  dragging: boolean;
  cleanup: () => void;
}

function isFirefoxEngine(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
    return !CSS.supports("selector(::-webkit-scrollbar)");
  }
  return /firefox/i.test(navigator.userAgent);
}

/**
 * Firefox does not support ::-webkit-scrollbar and can only render a flat
 * 2-color OS scrollbar via scrollbar-color. For Cyber (Windows 7) on Firefox,
 * hide the native scrollbar and mount an exact 15px glossy beveled Win7 rail
 * directly inside each scrollable element's parent host so z-index, clipping,
 * window dragging, and fade animations stay native-smooth.
 */
export default function useCyberScrollbars() {
  const look = useLook();

  useEffect(() => {
    if (look !== "cyber" || !isFirefoxEngine()) return;

    const root = document.documentElement;
    root.classList.add("cy-custom-sb");

    const tracks = new Map<HTMLElement, Track>();
    let raf = 0;

    const removeTrack = (el: HTMLElement) => {
      const t = tracks.get(el);
      if (!t) return;
      tracks.delete(el);
      t.cleanup();
      t.rail.remove();
      if (t.padded) {
        el.style.removeProperty("padding-right");
        delete el.dataset.w7Sb;
      }
      if (t.addedHostPos) {
        const stillUsed = [...tracks.values()].some((o) => o.host === t.host);
        if (!stillUsed) t.host.classList.remove("w7-sb-host");
      }
    };

    const syncThumb = (t: Track) => {
      const { el, rail, thumb } = t;
      const sh = el.scrollHeight;
      const ch = el.clientHeight;
      const trackH = rail.clientHeight;
      if (sh <= ch + 1 || trackH <= 0) return;
      const thumbH = Math.min(trackH - 2, Math.max(MIN_THUMB, (ch / sh) * trackH));
      const maxScroll = Math.max(1, sh - ch);
      const maxTop = Math.max(0, trackH - thumbH - 2);
      const top = 1 + (el.scrollTop / maxScroll) * maxTop;
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${top}px, 0)`;
    };

    const syncTrack = (t: Track) => {
      const { el, host, rail } = t;
      if (!el.isConnected || !host.isConnected) {
        removeTrack(el);
        return;
      }

      const cs = getComputedStyle(el);
      const er = el.getBoundingClientRect();
      const hidden =
        cs.display === "none" ||
        cs.visibility === "hidden" ||
        er.width < SB_W + 12 ||
        er.height < 28;

      const sh = el.scrollHeight;
      const ch = el.clientHeight;
      const alwaysScroll = cs.overflowY === "scroll";
      const overflows = sh > ch + (t.padded ? 0 : 1);

      if (hidden || (!overflows && !alwaysScroll)) {
        rail.hidden = true;
        if (t.padded && !overflows && !alwaysScroll) {
          el.style.removeProperty("padding-right");
          delete el.dataset.w7Sb;
          t.padded = false;
        }
        return;
      }

      if (!t.padded) {
        t.basePr = parseFloat(cs.paddingRight) || 0;
        el.style.paddingRight = `${t.basePr + SB_W}px`;
        el.dataset.w7Sb = "1";
        t.padded = true;
      }

      const bT = parseFloat(cs.borderTopWidth) || 0;
      const bB = parseFloat(cs.borderBottomWidth) || 0;
      const bR = parseFloat(cs.borderRightWidth) || 0;

      let top: number;
      let left: number;
      let height: number;
      if (el.offsetParent === host) {
        top = el.offsetTop + bT;
        left = el.offsetLeft + el.offsetWidth - bR - SB_W;
        height = Math.max(0, el.offsetHeight - bT - bB);
      } else {
        const hr = host.getBoundingClientRect();
        const hcs = getComputedStyle(host);
        const hBT = parseFloat(hcs.borderTopWidth) || 0;
        const hBL = parseFloat(hcs.borderLeftWidth) || 0;
        top = er.top - hr.top - hBT + bT + host.scrollTop;
        left = er.right - hr.left - hBL - bR - SB_W + host.scrollLeft;
        height = Math.max(0, er.height - bT - bB);
      }

      if (height < 20) {
        rail.hidden = true;
        return;
      }

      const topPx = `${top}px`;
      const leftPx = `${left}px`;
      const heightPx = `${height}px`;
      rail.hidden = false;
      if (rail.style.top !== topPx) rail.style.top = topPx;
      if (rail.style.left !== leftPx) rail.style.left = leftPx;
      if (rail.style.height !== heightPx) rail.style.height = heightPx;
      rail.classList.toggle("w7-sb--idle", !overflows);
      syncThumb(t);
    };

    const ensureTrack = (el: HTMLElement) => {
      if (tracks.has(el)) return;
      const host = el.parentElement;
      if (!host) return;

      let addedHostPos = false;
      if (getComputedStyle(host).position === "static") {
        host.classList.add("w7-sb-host");
        addedHostPos = true;
      }

      const rail = document.createElement("div");
      rail.className = "w7-sb";
      rail.setAttribute("aria-hidden", "true");
      rail.hidden = true;

      const thumb = document.createElement("div");
      thumb.className = "w7-sb-thumb";
      rail.appendChild(thumb);
      host.appendChild(rail);

      const t: Track = {
        el,
        host,
        rail,
        thumb,
        addedHostPos,
        basePr: 0,
        padded: false,
        dragging: false,
        cleanup: () => {},
      };

      let dragStartY = 0;
      let dragStartScroll = 0;
      let dragPointerId = -1;

      const onThumbDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        t.dragging = true;
        dragStartY = e.clientY;
        dragStartScroll = el.scrollTop;
        dragPointerId = e.pointerId;
        thumb.setPointerCapture(e.pointerId);
        rail.classList.add("w7-sb--drag");
      };

      const onThumbMove = (e: PointerEvent) => {
        if (!t.dragging || e.pointerId !== dragPointerId) return;
        const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
        const maxTop = Math.max(1, rail.clientHeight - thumb.offsetHeight - 2);
        const dy = e.clientY - dragStartY;
        el.scrollTop = dragStartScroll + (dy / maxTop) * maxScroll;
        syncThumb(t);
      };

      const onThumbUp = (e: PointerEvent) => {
        if (!t.dragging || e.pointerId !== dragPointerId) return;
        t.dragging = false;
        rail.classList.remove("w7-sb--drag");
        if (thumb.hasPointerCapture(e.pointerId)) thumb.releasePointerCapture(e.pointerId);
      };

      const onRailDown = (e: PointerEvent) => {
        if (e.button !== 0 || e.target === thumb) return;
        e.preventDefault();
        e.stopPropagation();
        const rr = rail.getBoundingClientRect();
        const clickY = e.clientY - rr.top;
        const thumbH = thumb.offsetHeight;
        const maxTop = Math.max(1, rail.clientHeight - thumbH - 2);
        const ratio = Math.min(1, Math.max(0, (clickY - thumbH / 2) / maxTop));
        el.scrollTop = ratio * Math.max(0, el.scrollHeight - el.clientHeight);
        syncThumb(t);
      };

      const onWheel = (e: WheelEvent) => {
        if (el.scrollHeight <= el.clientHeight + 1) return;
        e.preventDefault();
        el.scrollTop += e.deltaY;
        syncThumb(t);
      };

      let thumbRaf = 0;
      const onScroll = () => {
        if (!thumbRaf) {
          thumbRaf = requestAnimationFrame(() => {
            thumbRaf = 0;
            syncThumb(t);
          });
        }
      };

      thumb.addEventListener("pointerdown", onThumbDown);
      thumb.addEventListener("pointermove", onThumbMove);
      thumb.addEventListener("pointerup", onThumbUp);
      thumb.addEventListener("pointercancel", onThumbUp);
      rail.addEventListener("pointerdown", onRailDown);
      rail.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("scroll", onScroll, { passive: true });
      ro.observe(el);
      ro.observe(host);

      t.cleanup = () => {
        if (thumbRaf) cancelAnimationFrame(thumbRaf);
        thumb.removeEventListener("pointerdown", onThumbDown);
        thumb.removeEventListener("pointermove", onThumbMove);
        thumb.removeEventListener("pointerup", onThumbUp);
        thumb.removeEventListener("pointercancel", onThumbUp);
        rail.removeEventListener("pointerdown", onRailDown);
        rail.removeEventListener("wheel", onWheel);
        el.removeEventListener("scroll", onScroll);
        ro.unobserve(el);
        ro.unobserve(host);
      };

      tracks.set(el, t);
    };

    const syncAll = () => {
      raf = 0;
      const found = new Set<HTMLElement>();
      document.querySelectorAll<HTMLElement>(SCROLLER_SEL).forEach((el) => {
        found.add(el);
        ensureTrack(el);
      });
      for (const el of [...tracks.keys()]) {
        if (!found.has(el)) removeTrack(el);
      }
      for (const t of tracks.values()) syncTrack(t);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(syncAll);
    };

    const ro = new ResizeObserver(schedule);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        const target = r.target;
        if (target instanceof HTMLElement && (target.classList.contains("w7-sb") || target.classList.contains("w7-sb-thumb"))) {
          continue;
        }
        if (r.type === "attributes" && r.attributeName === "data-w7-sb") continue;
        schedule();
        return;
      }
    });

    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "data-capped", "open", "aria-hidden"],
    });
    const onDocScroll = (e: Event) => {
      if (e.target instanceof HTMLElement && tracks.has(e.target)) return;
      schedule();
    };

    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("scroll", onDocScroll, { passive: true, capture: true });
    document.addEventListener("animationend", schedule, { passive: true, capture: true });
    document.addEventListener("transitionend", schedule, { passive: true, capture: true });

    syncAll();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      mo.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", schedule);
      document.removeEventListener("scroll", onDocScroll, true);
      document.removeEventListener("animationend", schedule, true);
      document.removeEventListener("transitionend", schedule, true);
      for (const el of [...tracks.keys()]) removeTrack(el);
      root.classList.remove("cy-custom-sb");
    };
  }, [look]);
}
