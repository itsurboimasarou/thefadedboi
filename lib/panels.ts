import { useEffect, useState } from "react";

export type PanelView = "none" | "controls" | "customize" | "player" | "launcher";

export const PANEL_EVT = "control-panel-toggle";
export const CUSTOM_EVT = "custom-panel-toggle";
export const MUSIC_EVT = "music-player-toggle";
export const LAUNCHER_EVT = "launcher-toggle";
export const SWITCHER_EVT = "app-switcher-open";
export const PANEL_STATE_EVT = "control-panel-state";

export function toggleControlPanel() {
  window.dispatchEvent(new CustomEvent(PANEL_EVT));
}

export function toggleCustomPanel() {
  window.dispatchEvent(new CustomEvent(CUSTOM_EVT));
}

export function toggleMusicPlayer() {
  window.dispatchEvent(new CustomEvent(MUSIC_EVT));
}

export function toggleLauncher() {
  window.dispatchEvent(new CustomEvent(LAUNCHER_EVT));
}

export function openSwitcher() {
  window.dispatchEvent(new CustomEvent(SWITCHER_EVT));
}

export function usePanelView(): PanelView {
  const [view, setView] = useState<PanelView>("none");
  useEffect(() => {
    const h = (e: Event) => setView((e as CustomEvent<PanelView>).detail);
    window.addEventListener(PANEL_STATE_EVT, h);
    return () => window.removeEventListener(PANEL_STATE_EVT, h);
  }, []);
  return view;
}
