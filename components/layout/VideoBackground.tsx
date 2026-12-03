import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icons";
import {
  canSwapMedia,
  markBackdropUnavailable,
  resolveMedia,
  setBackdropMedia,
  useBackdropAvailability,
  useBackdropMedia,
  useMediaBackdrop,
} from "@/lib/backdrop";
import { useLocalized } from "@/lib/i18n";
import { backdropToolsUi as ui } from "@/lib/ui-strings";

const HOME = "/";

const BACKDROP_CLASSES = ["has-bg-video"];

export function primeBgVideo(href: string) {
  if (href === HOME) return;
  const root = document.documentElement;
  if (root.classList.contains("windowed")) return;
  if (!BACKDROP_CLASSES.some((c) => root.classList.contains(c))) return;
  root.classList.remove(...BACKDROP_CLASSES);
}

export default function VideoBackground({ hold = false }: { hold?: boolean }) {
  const t = useLocalized(ui);
  const ref = useRef<HTMLVideoElement>(null);
  const [orbField, setOrbField] = useState<HTMLElement | null>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [paused, setPaused] = useState(false);
  const avail = useBackdropAvailability();
  const on = useMediaBackdrop();
  const media = useBackdropMedia();
  const kind = resolveMedia(avail, on, media);
  const isMedia = kind !== null;
  const canSwap = isMedia && canSwapMedia(avail);
  const userPaused = useRef(false);
  const holdRef = useRef(hold);
  holdRef.current = hold;

  useEffect(() => {
    setOrbField(document.getElementById("orb-field"));
    setBody(document.body);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("has-bg-video", isMedia);
    return () => {
      root.classList.remove(...BACKDROP_CLASSES);
    };
  }, [isMedia]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (document.documentElement.classList.contains("lite-mode")) {
      v.pause();
      setPaused(true);
      return;
    }
    if (hold) v.pause();
    else if (!userPaused.current) v.play().catch(() => { });
  }, [kind, hold]);

  useEffect(() => {
    const onLite = (e: Event) => {
      const v = ref.current;
      if (!v) return;
      if ((e as CustomEvent<boolean>).detail) v.pause();
      else if (!holdRef.current && !userPaused.current) v.play().catch(() => { });
    };
    window.addEventListener("lite-mode-change", onLite);
    return () => window.removeEventListener("lite-mode-change", onLite);
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    userPaused.current = !v.paused;
    if (v.paused) v.play().catch(() => { });
    else v.pause();
  };

  if (!isMedia || !orbField) return null;

  const mediaEl =
    kind === "video" ? (
      <video
        ref={ref}
        className="bg-video"
        src={avail.videoSrc ?? ""}
        muted
        loop
        playsInline
        autoPlay={!hold}
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onError={() => markBackdropUnavailable("video")}
      />
    ) : (
      <img
        className="bg-image"
        src={avail.imageSrc ?? ""}
        alt=""
        aria-hidden="true"
        decoding="async"
        onError={() => markBackdropUnavailable("image")}
      />
    );

  const tools =
    body && !hold && (kind === "video" || canSwap)
      ? createPortal(
          <div className="backdrop-tools">
            {kind === "video" && (
              <button
                type="button"
                className="backdrop-tool"
                onClick={toggle}
                aria-pressed={paused}
                aria-label={paused ? t.play : t.pause}
                data-tip={paused ? t.play : t.pause}
                data-tip-pos="left"
              >
                <Icon name={paused ? "play" : "pause"} size={16} />
              </button>
            )}
            {canSwap && (
              <button
                type="button"
                className="backdrop-tool"
                onClick={() => setBackdropMedia(kind === "video" ? "image" : "video")}
                aria-label={kind === "video" ? t.toPhoto : t.toVideo}
                data-tip={kind === "video" ? t.toPhoto : t.toVideo}
                data-tip-pos="left"
              >
                <Icon name={kind === "video" ? "image" : "film"} size={16} />
              </button>
            )}
          </div>,
          body
        )
      : null;

  return (
    <>
      {createPortal(mediaEl, orbField)}
      {tools}
    </>
  );
}
