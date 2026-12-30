import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "@/lib/router";
import type { GalleryImage } from "@/lib/types";
import Icon from "../ui/Icons";
import GalleryTimeline, { type TimelineMark } from "./GalleryTimeline";
import { useLocalized } from "@/lib/i18n";
import { albumGridUi as ui } from "@/lib/ui-strings";
import useImageZoom from "@/lib/functions/useImageZoom";
import usePhotoSwipe from "@/lib/functions/usePhotoSwipe";
import { useIsoLayoutEffect } from "@/lib/functions/useIsoLayoutEffect";
import { loadSeen, markSeen } from "@/lib/seenThumbs";
import { TILE_WIDTHS, VIEW_WIDTHS, ZOOM_WIDTH, isThumbApi, thumbSrc, thumbSrcSet } from "@/lib/thumbs";

const FIT_SIZES = "(min-width: 1522px) 1400px, 92vw";
const EAGER_TILES = 4;
const ROW_HEIGHT = 300;
const ROW_STRETCH = 1.4;

function tileSizes(ratio: number): string {
  const width = Math.min(TILE_WIDTHS[1], Math.round(ratio * ROW_HEIGHT * ROW_STRETCH));
  return `(max-width: 599px) 100vw, ${width}px`;
}

function filenameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    return decodeURIComponent(pathname.split("/").pop() || "photo.jpg");
  } catch {
    return "photo.jpg";
  }
}

async function downloadImage(url: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/photo?src=${encodeURIComponent(url)}`);
    if (!res.ok) throw new Error(`photo fetch failed: ${res.status}`);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filenameFromUrl(url);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
    return true;
  } catch (err) {
    console.warn("[gallery] failed to download image:", err);
    return false;
  }
}

interface ThumbState {
  ready?: boolean;
  dead?: boolean;
  tries?: number;
  gen?: number;
  ratio?: number;
}

const MAX_RETRIES = 4;
const RETRY_DELAYS_MS = [1200, 2500, 4500, 7000];
const MAX_INFLIGHT = 3;
const STALL_MS = 16_000;
const WARM_DELAY_MS = 220;
const MAX_WARMED = 12;
const NOTHING_SEEN: ReadonlyMap<string, number> = new Map();

interface GridItem {
  full: string;
  thumb: string;
  name?: string;
  device?: string;
  ratio?: number;
  heavy?: boolean;
}

function viewProps(item: GridItem) {
  const srcSet = thumbSrcSet(item.thumb, VIEW_WIDTHS);
  return srcSet
    ? { sizes: FIT_SIZES, srcSet, src: thumbSrc(item.thumb, VIEW_WIDTHS[1]) }
    : { src: item.full };
}

function zoomSrc(item: GridItem): string {
  return item.heavy && isThumbApi(item.thumb) ? thumbSrc(item.thumb, ZOOM_WIDTH) : item.full;
}

export interface GridSection {
  label: string;
  count: number;
  mark?: string;
  sub?: { label: string; count: number }[];
}

interface AlbumGridProps {
  images: GalleryImage[];
  title: string;
  sections?: GridSection[];
  download?: boolean;
}
export default function AlbumGrid({ images, title, sections, download = true }: AlbumGridProps) {
  const t = useLocalized(ui);
  const router = useRouter();
  const [index, setIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const warmed = useRef<{ key: string; img: HTMLImageElement }[]>([]);
  const warmedSrcs = useRef<Set<string>>(new Set());
  const warmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warmingNow = useRef(false);
  const [thumbs, setThumbs] = useState<Record<string, ThumbState>>({});
  const thumbsRef = useRef<Record<string, ThumbState>>({});
  thumbsRef.current = thumbs;
  const [seen, setSeen] = useState(NOTHING_SEEN);
  const seenRef = useRef<ReadonlyMap<string, number>>(NOTHING_SEEN);
  seenRef.current = seen;
  const [unlocked, setUnlocked] = useState<Set<string>>(() => new Set());
  const unlockedRef = useRef<Set<string>>(new Set());
  const tileEls = useRef<Map<string, HTMLImageElement>>(new Map());
  const buttonEls = useRef<Map<string, HTMLButtonElement>>(new Map());
  const visibleSet = useRef<Set<string>>(new Set());
  const activeThumbs = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const settled = useRef<WeakSet<HTMLImageElement>>(new WeakSet());
  const [downloadBlocked, setDownloadBlocked] = useState(false);
  const retryTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const observerRef = useRef<IntersectionObserver | null>(null);
  const leavingRef = useRef(false);
  leavingRef.current = leaving;
  const lightboxOpenRef = useRef(false);
  lightboxOpenRef.current = index !== null;

  const items = useMemo(
    () =>
      images.map((it): GridItem =>
        typeof it === "string"
          ? { full: it, thumb: it }
          : {
              thumb: it.thumb ?? it.full,
              full: it.full,
              name: it.name,
              device: it.device,
              ratio: it.ratio,
              heavy: it.heavy,
            }
      ),
    [images]
  );

  const sectionsRef = useRef<HTMLDivElement>(null);
  const runs = useMemo(() => {
    let start = 0;
    return (sections ?? []).map((s) => {
      const from = start;
      start += s.count;
      let at = from;
      const sub = s.sub?.map((part) => {
        const piece = { label: part.label, from: at, to: at + part.count };
        at += part.count;
        return piece;
      });
      return { label: s.label, mark: s.mark, from, to: start, sub };
    });
  }, [sections]);
  const marks = useMemo(
    () =>
      runs.flatMap((r): TimelineMark[] =>
        r.mark === undefined ? [] : [{ id: String(r.from), group: r.mark, label: r.label }]
      ),
    [runs]
  );

  const patch = useCallback((src: string, next: Partial<ThumbState>) => {
    const prev = thumbsRef.current[src];
    const unchanged =
      prev && (Object.keys(next) as (keyof ThumbState)[]).every((k) => prev[k] === next[k]);
    if (unchanged) return;
    thumbsRef.current = { ...thumbsRef.current, [src]: { ...prev, ...next } };
    setThumbs((s) => ({ ...s, [src]: { ...s[src], ...next } }));
  }, []);

  useEffect(() => setMounted(true), []);
  useIsoLayoutEffect(() => {
    const map = new Map(loadSeen());
    seenRef.current = map;
    setSeen(map);
  }, []);
  useEffect(() => setDownloadBlocked(false), [index]);

  useEffect(() => setIndex(null), [images]);

  useEffect(() => {
    const onStart = () => {
      setLeaving(true);
      setIndex(null);
      warmed.current.forEach(({ img }) => { img.srcset = ""; img.src = ""; });
      warmed.current = [];
      warmedSrcs.current.clear();
    };
    const onDone = () => setLeaving(false);

    router.events.on("routeChangeStart", onStart);
    router.events.on("routeChangeComplete", onDone);
    router.events.on("routeChangeError", onDone);
    return () => {
      router.events.off("routeChangeStart", onStart);
      router.events.off("routeChangeComplete", onDone);
      router.events.off("routeChangeError", onDone);
    };
  }, [router.events]);

  const frameRef = useRef<HTMLDivElement>(null);
  const { zoom, zoomed, handlers } = useImageZoom(frameRef, index);
  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (dir: number) => setIndex((i) => (i === null ? i : (i + dir + items.length) % items.length)),
    [items.length]
  );

  const swipe = usePhotoSwipe(!zoomed && items.length > 1, step);

  const itemsRef = useRef<GridItem[]>(items);
  itemsRef.current = items;

  const clearWarmTimer = useCallback(() => {
    if (warmTimer.current !== null) {
      clearTimeout(warmTimer.current);
      warmTimer.current = null;
    }
  }, []);

  const clearWarmed = useCallback(() => {
    clearWarmTimer();
    warmingNow.current = false;
    warmed.current.forEach(({ img }) => {
      img.onload = null;
      img.onerror = null;
      img.srcset = "";
      img.src = "";
    });
    warmed.current = [];
    warmedSrcs.current.clear();
  }, [clearWarmTimer]);

  const clearActive = useCallback(() => {
    activeThumbs.current.forEach((timer) => clearTimeout(timer));
    activeThumbs.current.clear();
  }, []);

  const unlockThumb = useCallback((src: string) => {
    if (unlockedRef.current.has(src)) return;
    const next = new Set(unlockedRef.current);
    next.add(src);
    unlockedRef.current = next;
    setUnlocked(next);
  }, []);

  const revokeThumb = useCallback((src: string) => {
    const timer = activeThumbs.current.get(src);
    if (timer !== undefined) {
      clearTimeout(timer);
      activeThumbs.current.delete(src);
    }
    const imgEl = tileEls.current.get(src);
    if (imgEl && !thumbsRef.current[src]?.ready) {
      settled.current.add(imgEl);
      imgEl.onload = null;
      imgEl.onerror = null;
      imgEl.srcset = "";
      imgEl.src = "";
    }
    if (unlockedRef.current.has(src) && !thumbsRef.current[src]?.ready) {
      const next = new Set(unlockedRef.current);
      next.delete(src);
      unlockedRef.current = next;
      setUnlocked(next);
    }
  }, []);

  const pumpQueueRef = useRef<() => void>(() => {});

  const releaseActive = useCallback((src: string) => {
    const timer = activeThumbs.current.get(src);
    if (timer === undefined) return;
    clearTimeout(timer);
    activeThumbs.current.delete(src);
    pumpQueueRef.current();
  }, []);

  const onThumbError = useCallback(
    (src: string, isTile = true) => {
      const tries = thumbsRef.current[src]?.tries ?? 0;
      if (isTile) revokeThumb(src);
      if (tries >= MAX_RETRIES) {
        patch(src, { dead: true });
        if (isTile) pumpQueueRef.current();
        return;
      }
      const prevTimer = retryTimers.current.get(src);
      if (prevTimer) clearTimeout(prevTimer);
      const delay = RETRY_DELAYS_MS[tries] ?? 7000;
      const timer = setTimeout(() => {
        retryTimers.current.delete(src);
        patch(src, { tries: tries + 1, dead: false });
        if (isTile) pumpQueueRef.current();
      }, delay);
      retryTimers.current.set(src, timer);
      if (isTile) pumpQueueRef.current();
    },
    [patch, revokeThumb]
  );

  const pumpQueue = useCallback(() => {
    if (leavingRef.current || lightboxOpenRef.current) return;
    if (activeThumbs.current.size >= MAX_INFLIGHT) return;

    const list = itemsRef.current;
    const stateMap = thumbsRef.current;
    const vis = visibleSet.current;
    const hasIO = typeof IntersectionObserver !== "undefined";

    const isPending = (src: string) => {
      const st = stateMap[src];
      if (st?.ready || st?.dead) return false;
      if (activeThumbs.current.has(src)) return false;
      if (unlockedRef.current.has(src)) return false;
      if (retryTimers.current.has(src)) return false;
      return true;
    };

    for (let i = 0; i < list.length && activeThumbs.current.size < MAX_INFLIGHT; i++) {
      const src = list[i].thumb;
      if ((hasIO && !vis.has(src)) || !isPending(src)) continue;
      const loadingSrc = src;
      const timer = setTimeout(() => {
        if (!activeThumbs.current.has(loadingSrc)) return;
        onThumbError(loadingSrc, true);
      }, STALL_MS);
      activeThumbs.current.set(loadingSrc, timer);
      unlockThumb(loadingSrc);
    }
  }, [onThumbError, unlockThumb]);

  pumpQueueRef.current = pumpQueue;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      pumpQueue();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const entry of entries) {
          const src = (entry.target as HTMLElement).dataset.thumb;
          if (!src) continue;
          if (entry.isIntersecting) {
            if (!visibleSet.current.has(src)) {
              visibleSet.current.add(src);
              changed = true;
            }
          } else if (visibleSet.current.delete(src)) {
            if (activeThumbs.current.has(src) && !thumbsRef.current[src]?.ready) {
              revokeThumb(src);
              changed = true;
            }
          }
        }
        if (changed) pumpQueue();
      },
      { rootMargin: "200px 0px" }
    );
    observerRef.current = io;
    buttonEls.current.forEach((el) => io.observe(el));
    pumpQueue();
    return () => {
      io.disconnect();
      observerRef.current = null;
      visibleSet.current.clear();
    };
  }, [items, pumpQueue, revokeThumb]);

  useEffect(() => {
    clearActive();
    clearWarmed();
    retryTimers.current.forEach(clearTimeout);
    retryTimers.current.clear();
    const keptReady = new Set<string>();
    for (const src of unlockedRef.current) {
      if (thumbsRef.current[src]?.ready) keptReady.add(src);
    }
    unlockedRef.current = keptReady;
    setUnlocked(keptReady);
    pumpQueue();
  }, [items, clearActive, clearWarmed, pumpQueue]);

  useEffect(() => {
    if (index === null) pumpQueue();
  }, [index, pumpQueue]);

  const retryTile = useCallback(
    (src: string) => {
      const prevTimer = retryTimers.current.get(src);
      if (prevTimer) {
        clearTimeout(prevTimer);
        retryTimers.current.delete(src);
      }
      if (unlockedRef.current.has(src)) {
        const next = new Set(unlockedRef.current);
        next.delete(src);
        unlockedRef.current = next;
        setUnlocked(next);
      }
      patch(src, { dead: false, ready: false, tries: 0, gen: (thumbsRef.current[src]?.gen ?? 0) + 1 });
      visibleSet.current.add(src);
      pumpQueue();
    },
    [patch, pumpQueue]
  );

  useEffect(() => {
    const onOnline = () => {
      let retried = false;
      for (const [src, st] of Object.entries(thumbsRef.current)) {
        if (st.dead) {
          retryTile(src);
          retried = true;
        }
      }
      if (retried) pumpQueue();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [pumpQueue, retryTile]);

  useEffect(() => () => {
    clearActive();
    clearWarmed();
    retryTimers.current.forEach(clearTimeout);
    retryTimers.current.clear();
  }, [clearActive, clearWarmed]);

  const onThumbLoad = useCallback(
    (src: string, el: HTMLImageElement) => {
      const { naturalWidth: w, naturalHeight: h } = el;
      const ratio = w && h ? Math.round((w / h) * 1000) / 1000 : undefined;
      patch(src, ratio ? { ready: true, dead: false, ratio } : { ready: true, dead: false });
      if (ratio) markSeen(src, ratio);
      releaseActive(src);
    },
    [releaseActive]
  );

  const bindButton = (src: string) => (el: HTMLButtonElement | null) => {
    const prev = buttonEls.current.get(src);
    if (prev && prev !== el) {
      observerRef.current?.unobserve(prev);
      buttonEls.current.delete(src);
    }
    if (!el) return;
    buttonEls.current.set(src, el);
    observerRef.current?.observe(el);
  };

  const bindTile = (src: string) => (el: HTMLImageElement | null) => {
    if (!el) {
      tileEls.current.delete(src);
      return;
    }
    tileEls.current.set(src, el);
    if (!el.complete || settled.current.has(el)) return;
    settled.current.add(el);
    if (el.naturalWidth) onThumbLoad(src, el);
    else onThumbError(src, true);
  };

  const tileState = (img: GridItem) => {
    const state = thumbs[img.thumb];
    const kept = seen.get(img.thumb);
    const shouldLoad = !state?.dead && (unlocked.has(img.thumb) || !!state?.ready);
    return {
      loaded: !!state?.ready,
      ready: !!state?.ready,
      dead: !!state?.dead,
      tries: state?.tries ?? 0,
      gen: state?.gen ?? 0,
      ratio: state?.ratio ?? img.ratio ?? kept,
      shouldLoad,
    };
  };

  const warm = (item: GridItem) => {
    if (
      leavingRef.current ||
      lightboxOpenRef.current ||
      warmingNow.current ||
      activeThumbs.current.size > 0 ||
      warmedSrcs.current.has(item.full)
    ) {
      return;
    }
    warmedSrcs.current.add(item.full);
    warmingNow.current = true;
    const i = new window.Image();
    i.decoding = "async";
    const done = () => {
      warmingNow.current = false;
      i.onload = null;
      i.onerror = null;
    };
    i.onload = done;
    i.onerror = done;
    const view = viewProps(item);
    if (view.srcSet) {
      i.sizes = view.sizes;
      i.srcset = view.srcSet;
    }
    i.src = view.src;
    warmed.current.push({ key: item.full, img: i });
    if (warmed.current.length > MAX_WARMED) {
      const dropped = warmed.current.shift();
      if (dropped) {
        warmedSrcs.current.delete(dropped.key);
        dropped.img.onload = null;
        dropped.img.onerror = null;
        dropped.img.srcset = "";
        dropped.img.src = "";
      }
    }
  };

  const scheduleWarm = (item: GridItem) => {
    clearWarmTimer();
    warmTimer.current = setTimeout(() => {
      warmTimer.current = null;
      warm(item);
    }, WARM_DELAY_MS);
  };

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  const current = index !== null ? items[index] : undefined;
  const loaded = !!current && loadedSrc === current.full;

  const lightbox =
    index !== null && current ? (
      <div
        className="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={t.photoViewer(title)}
        onClick={close}
      >
        <div
          className={`lightbox-frame${zoomed ? " lightbox-frame--zoomed" : ""}`}
          ref={frameRef}
          {...handlers}
          onPointerDown={(e) => { handlers.onPointerDown(e); swipe.onPointerDown(e); }}
          onPointerMove={(e) => { handlers.onPointerMove(e); swipe.onPointerMove(e); }}
          onPointerUp={(e) => { handlers.onPointerUp(); swipe.onPointerEnd(e); }}
          onPointerCancel={(e) => { handlers.onPointerCancel(); swipe.onPointerEnd(e); }}
          style={{
            transform: `translateX(${swipe.dx}px)`,
            transition: swipe.settling ? "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)" : "none",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="lightbox-zoom"
            style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
          >
            <img
              src={tileEls.current.get(current.thumb)?.currentSrc || thumbSrc(current.thumb, TILE_WIDTHS[0])}
              alt=""
              aria-hidden="true"
              className="lightbox-preview"
              style={{ opacity: loaded ? 0 : 1 }}
            />
            <img
              key={`${current.full}#${thumbs[current.full]?.tries ?? 0}`}
              {...viewProps(current)}
              alt={t.fullSizeAlt(title, index + 1)}
              className="lightbox-full"
              decoding="async"
              fetchPriority="high"
              onLoad={() => setLoadedSrc(current.full)}
              onError={() => onThumbError(current.full, false)}
              style={{ opacity: loaded ? 1 : 0, transition: "opacity 0.25s" }}
            />
            {zoomed && (
              <img
                key={`full-${current.full}`}
                src={zoomSrc(current)}
                alt=""
                aria-hidden="true"
                className="lightbox-full"
                decoding="async"
                draggable={false}
              />
            )}
          </div>
          {items.length > 1 &&
            [...new Set([1, -1].map((dir) => (index + dir + items.length) % items.length))].map((n) => {
              return (
                <img
                  key={`pre-${items[n].full}`}
                  {...viewProps(items[n])}
                  alt=""
                  aria-hidden="true"
                  className="lightbox-full"
                  decoding="async"
                  fetchPriority="low"
                  style={{ opacity: 0, pointerEvents: "none" }}
                />
              );
            })}
        </div>
        {(current.name || current.device) && (
          <div className="lightbox-title" aria-hidden="true">
            {current.name && (
              <span className="lightbox-title-name">{current.name}</span>
            )}
            {current.device && (
              <span className="lightbox-title-device">{current.device}</span>
            )}
          </div>
        )}
        <button type="button" className="lightbox-close" onClick={close} aria-label={t.close} data-tip={t.close}>
          <Icon name="close" size={18} />
        </button>
        {download && (
          <button
            type="button"
            className="lightbox-download"
            onClick={async (e) => {
              e.stopPropagation();
              const ok = await downloadImage(current.full);
              setDownloadBlocked(!ok);
            }}
            aria-label={t.download}
            data-tip={t.download}
          >
            <Icon name="download" size={18} />
          </button>
        )}
        {downloadBlocked && (
          <div className="lightbox-toast" onClick={(e) => e.stopPropagation()}>
            <span>{t.downloadBlocked}</span>
            <button
              type="button"
              className="lightbox-toast-dismiss"
              onClick={() => setDownloadBlocked(false)}
              aria-label={t.dismiss}
              data-tip={t.dismiss}
              data-tip-pos="up"
            >
              <Icon name="close" size={12} />
            </button>
          </div>
        )}
        {items.length > 1 && (
          <>
            <button
              type="button"
              className="lightbox-nav lightbox-nav--prev"
              onClick={(e) => { e.stopPropagation(); step(-1); }}
              aria-label={t.previousPhoto}
              data-tip={t.previousPhoto}
              data-tip-pos="right"
            >
              <Icon name="chevronLeft" size={22} />
            </button>
            <button
              type="button"
              className="lightbox-nav lightbox-nav--next"
              onClick={(e) => { e.stopPropagation(); step(1); }}
              aria-label={t.nextPhoto}
              data-tip={t.nextPhoto}
              data-tip-pos="left"
            >
              <Icon name="chevronRight" size={22} />
            </button>
          </>
        )}
        <span className="lightbox-count">{index + 1} / {items.length}</span>
      </div>
    ) : null;

  const grid = (from: number, to: number) => (
      <div className="album-grid">
        {items.slice(from, to).map((img, n) => {
          const i = from + n;
          if (leaving) return <span key={img.full} className="album-thumb" aria-hidden="true" />;
          const { loaded, ready, dead, tries, gen, ratio, shouldLoad } = tileState(img);
          return (
            <button
              key={img.full}
              ref={bindButton(img.thumb)}
              data-thumb={img.thumb}
              type="button"
              className="album-thumb"
              style={{ "--ratio": ratio ?? 1 } as CSSProperties}
              onMouseEnter={() => { if (loaded) scheduleWarm(img); }}
              onMouseLeave={clearWarmTimer}
              onClick={() => (dead ? retryTile(img.thumb) : setIndex(i))}
              aria-label={t.viewPhotoAria(i + 1, title)}
            >
              {!loaded && !dead && <span className="thumb-loader" aria-hidden="true" />}
              {dead && (
                <span className="thumb-failed" aria-hidden="true">
                  <Icon name="circleArrow" size={20} />
                </span>
              )}
              {shouldLoad && (
                <img
                  key={`${img.thumb}#${gen}-${tries}`}
                  ref={bindTile(img.thumb)}
                  sizes={tileSizes(ratio ?? 1.5)}
                  srcSet={thumbSrcSet(img.thumb, TILE_WIDTHS)}
                  src={thumbSrc(img.thumb, TILE_WIDTHS[1])}
                  alt={t.photoAlt(title, i + 1)}
                  decoding="async"
                  loading="eager"
                  fetchPriority={i < EAGER_TILES ? "high" : "auto"}
                  onLoad={(e) => {
                    if (settled.current.has(e.currentTarget)) return;
                    settled.current.add(e.currentTarget);
                    onThumbLoad(img.thumb, e.currentTarget);
                  }}
                  onError={(e) => {
                    if (settled.current.has(e.currentTarget)) return;
                    settled.current.add(e.currentTarget);
                    onThumbError(img.thumb, true);
                  }}
                  style={{ opacity: ready ? 1 : 0 }}
                />
              )}
              {(img.name || img.device) && !dead && (
                <span className="album-thumb-caption" aria-hidden="true">
                  {img.device && (
                    <span className="album-thumb-device">{img.device}</span>
                  )}
                  {img.name && (
                    <span className="album-thumb-name">{img.name}</span>
                  )}
                </span>
              )}
            </button>
          );
        })}
        {!leaving &&
          Array.from({ length: 5 }, (_, i) => (
            <span key={`filler-${i}`} className="album-thumb-filler" aria-hidden="true" />
          ))}
      </div>
  );

  return (
    <>
      {runs.length === 0 ? (
        grid(0, items.length)
      ) : (
        <div className="album-sections" ref={sectionsRef}>
          {marks.length > 1 && <GalleryTimeline marks={marks} container={sectionsRef} />}
          {runs.map((run) => (
            <section key={`${run.from}-${run.label}`} className="album-section" data-mark={run.from}>
              <h2 className="album-divider">{run.label}</h2>
              {run.sub
                ? run.sub.map((part) => (
                    <div key={`${part.from}-${part.label}`} className="album-subsection">
                      <h3 className="album-subdivider">{part.label}</h3>
                      {grid(part.from, part.to)}
                    </div>
                  ))
                : grid(run.from, run.to)}
            </section>
          ))}
        </div>
      )}
      {mounted && lightbox && createPortal(lightbox, document.body)}
    </>
  );
}
