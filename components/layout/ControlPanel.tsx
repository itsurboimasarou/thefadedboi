import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "../ui/Icons";
import LiteModeToggle from "../controls/LiteMode";
import AutoHideToggle from "../controls/HuBarPinned";
import DockControl, { useDock } from "../controls/HuBarDock";
import BarModeControl, { useBarMode } from "../controls/BarMode";
import LangSwitch from "../controls/LangSwitch";
import StatusClock from "../widgets/StatusClock";
import StatusBadge from "../widgets/StatusBadge";
import ChangelogDialog from "../content/ChangelogDialog";
import ConfirmDialog from "../content/ConfirmDialog";
import MusicPlayer from "../widgets/MusicPlayer";
import CustomPanel from "./CustomPanel";
import { PRSM_KEYS } from "../controls/Luminated";
import { accentSets } from "@/lib/configs/accents.config";
import { isCompact } from "@/lib/functions/useHuBarFit";
import { useInert } from "@/lib/functions/useInert";
import { displayZoom, usePanelFit } from "@/lib/functions/usePanelFit";
import { usePanelSwipe } from "@/lib/functions/usePanelSwipe";
import { useLocalized } from "@/lib/i18n";
import { CUSTOM_EVT, MUSIC_EVT, PANEL_EVT, PANEL_STATE_EVT, type PanelView } from "@/lib/panels";
import { controlPanelUi as ui, customPanelUi, barModeUi } from "@/lib/ui-strings";

function resetAllToDefault() {
  const keys = [
    "theme", "glass-fx", "lite-mode", "hubar-pinned", "hubar-dock",
    "lang", "logo-custom", "accent-set", "hubar-shape",
    "accent-bg", "accent-bg-mix", "accent-bg-motion", "bg-backdrop", "bg-media",
    "accent-bg-style", "accent-bg-dir", "accent-bg-angle", "accent-bg-speed",
    "accent-bg-grain", "glass-tint", "bar-mode", "stars", "stars-rate",
    "bg-media-on", "entrance-style", "entrance-shuffle", "entrance-ending", ...PRSM_KEYS,
    ...accentSets.map((s) => `accent-element-${s.key}`),
  ];
  try {
    for (const k of keys) localStorage.removeItem(k);
  } catch {}
  window.location.reload();
}

export default function ControlPanel({ changelog }: { changelog: string }) {
  const t = useLocalized(ui);
  const ct = useLocalized(customPanelUi);
  const barT = useLocalized(barModeUi);
  const tipPos = useDock() === "bottom" ? "up" : "down";
  const [visiblePanel, setVisiblePanel] = useState<PanelView>("none");
  const open = visiblePanel === "controls";
  const customOpen = visiblePanel === "customize";
  const playerOpen = visiblePanel === "player";
  const lastPanelRef = useRef<Exclude<PanelView, "none">>("customize");
  useEffect(() => {
    if (visiblePanel !== "none") lastPanelRef.current = visiblePanel;
  }, [visiblePanel]);
  const visiblePanelRef = useRef<PanelView>("none");
  useEffect(() => { visiblePanelRef.current = visiblePanel; }, [visiblePanel]);

  const [neighbour, setNeighbour] = useState<"player" | "customize" | null>(null);
  const navigateTo = (next: PanelView) => {
    const current = visiblePanelRef.current;
    const other = current === "controls" ? next : next === "controls" ? current : null;
    setNeighbour(other === "player" || other === "customize" ? other : null);
    setVisiblePanel(next);
  };

  const [logOpen, setLogOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const closeReset = useCallback(() => setResetOpen(false), []);
  const split = useBarMode() === "split";
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const [customDrag, setCustomDrag] = useState<number | null>(null);

  useInert(panelRef, !open);
  usePanelFit(panelRef, scrollRef, Infinity, displayZoom);

  useEffect(() => {
    const toggle = (view: Exclude<PanelView, "none">) =>
      navigateTo(visiblePanelRef.current === view ? "none" : view);
    const onControls = () => toggle("controls");
    const onPlayer = () => toggle("player");
    const onCustom = () => {
      if (!isCompact()) return toggle("customize");
      navigateTo(visiblePanelRef.current === "none" ? lastPanelRef.current : "none");
    };
    window.addEventListener(PANEL_EVT, onControls);
    window.addEventListener(CUSTOM_EVT, onCustom);
    window.addEventListener(MUSIC_EVT, onPlayer);
    return () => {
      window.removeEventListener(PANEL_EVT, onControls);
      window.removeEventListener(CUSTOM_EVT, onCustom);
      window.removeEventListener(MUSIC_EVT, onPlayer);
    };
  }, []);

  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [open]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(PANEL_STATE_EVT, { detail: visiblePanel }));
  }, [visiblePanel]);

  useEffect(() => {
    if (visiblePanel === "none") return;
    const isOutside = (t: Node) =>
      !(t as Element).closest?.(".control-panel") &&
      !(t as Element).closest?.(".hubar-trigger") &&
      !(t as Element).closest?.(".status-clock") &&
      !(t as Element).closest?.(".lang-switch") &&
      !(t as Element).closest?.(".hubar-nowplaying-group") &&
      !(t as Element).closest?.(".panel-indicator") &&
      !(t as Element).closest?.(".notice-backdrop");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !logOpen && !resetOpen) navigateTo("none");
    };
    const onDown = (e: MouseEvent) => {
      if (isOutside(e.target as Node)) navigateTo("none");
    };
    const onTouch = (e: TouchEvent) => {
      if (isOutside(e.target as Node)) navigateTo("none");
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onTouch);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onTouch);
    };
  }, [visiblePanel, logOpen, resetOpen]);

  const toPlayer = usePanelSwipe({
    panelRef,
    enabled: open,
    direction: "right",
    dragProgress,
    setDragProgress,
    onCommit: () => navigateTo("player"),
  });
  const toCustom = usePanelSwipe({
    panelRef,
    enabled: open,
    direction: "right",
    invert: true,
    dragProgress: customDrag,
    setDragProgress: setCustomDrag,
    onCommit: () => navigateTo("customize"),
  });
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { toPlayer.onTouchStart(e); toCustom.onTouchStart(e); },
    onTouchMove: (e: React.TouchEvent) => { toPlayer.onTouchMove(e); toCustom.onTouchMove(e); },
    onTouchEnd: () => { toPlayer.onTouchEnd(); toCustom.onTouchEnd(); },
    onMouseDown: (e: React.MouseEvent) => { toPlayer.onMouseDown(e); toCustom.onMouseDown(e); },
    onWheel: (e: React.WheelEvent) => { toPlayer.onWheel(e); toCustom.onWheel(e); },
  };
  const dragging = dragProgress !== null || customDrag !== null;
  const dragStyle = customDrag
    ? {
        transform: `translateX(calc(${-customDrag * 100}% - ${customDrag * 16}px))`,
        opacity: 1 - customDrag,
      }
    : dragProgress !== null
      ? {
          transform: `translateX(calc(${dragProgress * 100}% + ${dragProgress * 16}px))`,
          opacity: 1 - dragProgress,
        }
      : dragging ? { transform: "translateX(0)", opacity: 1 } : undefined;

  return (
    <>
      <div
        id="control-panel"
        ref={panelRef}
        className={`control-panel${open ? " control-panel--open" : ""}${dragging ? " control-panel--dragging" : ""}${neighbour ? " panel-switching" : ""}${neighbour === "customize" ? " panel-switching--fwd" : ""}`}
        style={dragStyle}
        role="dialog"
        aria-label={t.siteControls}
        {...swipe}
      >
        <div className="panel-head">
          <h2 className="h-with-icon panel-title">
            <Icon name="spark" size={18} />
            <span className="panel-title-text">{t.controls}</span>
          </h2>
          <div className="glance-row--mobile-only">
            <StatusBadge expanded />
            <StatusClock passive />
          </div>
          <div className="panel-head-actions">
            <button
              type="button"
              className="panel-back-btn panel-changelog-btn"
              onClick={() => setLogOpen(true)}
              aria-label={t.changelog}
            >
              <Icon name="blog" size={14} />
              {t.changelog}
            </button>
            <button
              type="button"
              className="panel-icon-btn"
              onClick={() => setResetOpen(true)}
              aria-label={t.resetAll}
              data-tip={t.resetAll}
            >
              <Icon name="circleArrow" size={16} />
            </button>
            <button
              type="button"
              className="panel-icon-btn panel-close-btn"
              onClick={() => navigateTo("none")}
              aria-label={t.close}
              data-tip={t.close}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-scroll" ref={scrollRef}>
          <dl className="fact-grid glance-grid">
            <div>
              <dt>
                <Icon name="gear" size={15} />
                {t.liteMode}
              </dt>
              <dd className="dd-row">
                <LiteModeToggle />
                <span className="info-tip" tabIndex={0} aria-label={t.aboutLite} data-tip={t.liteTip}>
                  <Icon name="info" size={17} />
                </span>
              </dd>
            </div>

            <div className="glance-row--autohide">
              <dt>
                <Icon name="thumbtack" size={15} />
                {t.autoHide}
              </dt>
              <dd className="dd-row">
                <AutoHideToggle />
                <span className="info-tip" tabIndex={0} aria-label={t.aboutAutoHide} data-tip={t.autoHideTip}>
                  <Icon name="info" size={17} />
                </span>
              </dd>
            </div>

            <div className="glance-row--bars">
              <dt>
                <Icon name="display" size={15} />
                {barT.bars}
                <span className="info-tip" tabIndex={0} aria-label={barT.aboutBars} data-tip={barT.barsTip}>
                  <Icon name="info" size={17} />
                </span>
              </dt>
              <dd className="dd-row">
                <BarModeControl />
              </dd>
            </div>

            <div className="glance-row--dock">
              <dt>
                <Icon name="target" size={15} />
                {split ? barT.position : t.huBarPosition}
              </dt>
              <dd className="dd-row">
                <DockControl />
              </dd>
            </div>

            <div className="glance-row--mobile-only glance-row--lang">
              <dt>
                <Icon name="globe" size={15} />
                {t.language}
              </dt>
              <dd className="dd-row">
                <LangSwitch />
              </dd>
            </div>
          </dl>

          <div className="panel-quick-links panel-quick-links--mobile">
            <button
              type="button"
              className="text-btn"
              onClick={() => setLogOpen(true)}
            >
              <Icon name="blog" size={14} />
              {t.changelog}
            </button>
          </div>
        </div>

        <p className="panel-swipe-hint">{t.swipeHint}</p>
      </div>

      <CustomPanel
        open={customOpen}
        onClose={() => navigateTo("none")}
        onBack={() => navigateTo("controls")}
        dragProgress={customDrag}
        setDragProgress={setCustomDrag}
        switching={neighbour === "customize"}
      />

      <ChangelogDialog
        open={logOpen}
        onClose={() => setLogOpen(false)}
        changelog={changelog}
      />
      <ConfirmDialog
        open={resetOpen}
        title={t.resetTitle}
        message={t.resetWarning}
        confirmLabel={t.resetConfirm}
        cancelLabel={t.cancel}
        onConfirm={resetAllToDefault}
        onClose={closeReset}
      />
      <MusicPlayer
        open={playerOpen}
        onClose={() => navigateTo("controls")}
        onDismiss={() => navigateTo("none")}
        dragProgress={dragProgress}
        setDragProgress={setDragProgress}
        switching={neighbour === "player"}
      />

      <div
        className={`panel-indicator${visiblePanel !== "none" ? " panel-indicator--visible" : ""}`}
        role="tablist"
        aria-label={t.activePanel}
      >
        <span className="panel-indicator-slot" data-tip={t.musicPlayer} data-tip-pos={tipPos}>
          <button
            type="button"
            role="tab"
            className={`panel-indicator-btn${playerOpen ? " panel-indicator-btn--active" : ""}`}
            onClick={() => navigateTo("player")}
            aria-selected={playerOpen}
            aria-label={t.musicPlayer}
          >
            <Icon name="music" size={15} />
          </button>
        </span>
        <span className="panel-indicator-slot" data-tip={t.siteControls} data-tip-pos={tipPos}>
          <button
            type="button"
            role="tab"
            className={`panel-indicator-btn${open ? " panel-indicator-btn--active" : ""}`}
            onClick={() => navigateTo("controls")}
            aria-selected={open}
            aria-label={t.siteControls}
          >
            <Icon name="spark" size={15} />
          </button>
        </span>
        <span className="panel-indicator-slot" data-tip={ct.title} data-tip-pos={tipPos}>
          <button
            type="button"
            role="tab"
            className={`panel-indicator-btn${customOpen ? " panel-indicator-btn--active" : ""}`}
            onClick={() => navigateTo("customize")}
            aria-selected={customOpen}
            aria-label={ct.title}
          >
            <Icon name="wallBrush" size={15} />
          </button>
        </span>
      </div>
    </>
  );
}
