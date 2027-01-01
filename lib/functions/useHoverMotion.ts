import { useEffect, useRef } from "react";
import { motionMode } from "@/lib/motion";
import type { IconMotion } from "@/lib/types";

const HOST = "a, button, summary, label, [role='button'], [role='tab'], [role='switch'], [role='option']";

export function useHoverMotion<T extends HTMLElement>(motion: IconMotion | undefined) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!motion || !el) return;
    const host = el.closest<HTMLElement>(HOST) ?? el;
    if (host.closest(".app-bar-btn")) return;
    const tile = el.closest<HTMLElement>(".desktop-icon-tile");
    const play = () => {
      if ("play" in el.dataset) return;
      if (motionMode() === "off" || document.documentElement.classList.contains("lite-mode")) return;
      el.dataset.play = "";
    };
    const onHostEnter = () => {
      if (!tile || document.documentElement.dataset.look === "cyber") play();
    };
    const end = (e: AnimationEvent) => {
      if (e.animationName.startsWith("icn-")) delete el.dataset.play;
    };
    host.addEventListener("pointerenter", onHostEnter);
    tile?.addEventListener("pointerenter", play);
    host.addEventListener("focusin", play);
    el.addEventListener("animationend", end);
    return () => {
      host.removeEventListener("pointerenter", onHostEnter);
      tile?.removeEventListener("pointerenter", play);
      host.removeEventListener("focusin", play);
      el.removeEventListener("animationend", end);
      delete el.dataset.play;
    };
  }, [motion]);

  return ref;
}
