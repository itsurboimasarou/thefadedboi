import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Icon from "../ui/Icons";
import LiteModeToggle, { useLiteMode } from "../controls/LiteMode";
import MotionLevelControl from "../controls/MotionLevel";
import AutoHideToggle from "../controls/HuBarPinned";
import DockControl from "../controls/HuBarDock";
import BarModeControl from "../controls/BarMode";
import LangSwitch from "../controls/LangSwitch";
import { ABOUT_CTRL_VERSION_KEY, ABOUT_EXTRA_VISITOR_KEY, useShowCtrlVersion } from "@/lib/aboutSettings";
import ClockFormatControl from "../controls/ClockFormat";
import NavAlignControl from "../controls/NavAlign";
import TabletWindowsControl from "../controls/TabletWindows";
import { PRSM_KEYS } from "../controls/Luminated";
import { FLOW_KEYS } from "../themes/elegant/flow-settings";
import { CYBER_SOUND_KEYS, playCyberSoundAndWait } from "../themes/cyber/sound";
import { readSavedTrack } from "@/lib/musicState";
import { PERF_MEASURE_KEY } from "@/lib/perf";
import { isLowRamDevice } from "@/lib/lowRam";
import { preloadCustomPanel, preloadLauncher, preloadMusicPlayer } from "@/lib/preload";
import { preloadLogos } from "@/lib/imagePreload";
import ChangelogDialog from "../content/ChangelogDialog";
import ConfirmDialog from "../content/ConfirmDialog";

const MusicPlayer = lazy(() => preloadMusicPlayer() as Promise<{ default: typeof import("../widgets/MusicPlayer").default }>);
const CustomPanel = lazy(() => preloadCustomPanel() as Promise<{ default: typeof import("./CustomPanel").default }>);
const Launcher = lazy(() => preloadLauncher() as Promise<{ default: typeof import("./Launcher").default }>);

const XMAS_KEYS = ["snowy-xmas", "snowy-xmas-media"];
const SEASON_OFF_KEY = "season-bulletin-off";
import { MOTION_KEY } from "@/lib/motion";
import { accentSets } from "@/lib/configs/accents.config";
import { siteVersion } from "@/lib/configs/site.config";
import { isCompact, useCompact } from "@/lib/functions/useHuBarFit";
import { useInert } from "@/lib/functions/useInert";
import { TABLET_WINDOWS_KEY, useIsTablet } from "@/lib/functions/useWindowed";
import { SETUP_KEY } from "@/lib/sysWindows";
import { appMaxKey } from "./AppWindow";
import { appRectKey } from "./WindowManager";
import { expandableApps, navItems } from "@/lib/configs/nav.config";
import { displayZoom, usePanelFit } from "@/lib/functions/usePanelFit";
import { LOOK_KEY, lookColorsKey, lookPaletteKey, useLookTheme } from "@/lib/look";
import { BOX_TONE_KEY } from "../controls/BoxTone";
import { themes } from "@/lib/configs/themes.config";
import { useLocalized } from "@/lib/i18n";
import { CUSTOM_EVT, LAUNCHER_EVT, MUSIC_EVT, PANEL_EVT, PANEL_STATE_EVT, type PanelView } from "@/lib/panels";
import { controlPanelUi as ui, barModeUi, clockUi, motionLevelUi, navAlignUi, tabletUi } from "@/lib/ui-strings";

const SWIPE_IGNORE = 'input[type="range"], [role="slider"], .player-progress';
const CLOSE_FULL = 130;
const CLOSE_TRAVEL = 56;

let resetting = false;
async function resetAllToDefault() {
  if (resetting) return;
  resetting = true;
  await playCyberSoundAndWait("error", 950);
  const keys = [
    "theme", "glass-fx", "lite-mode", "hubar-pinned", "hubar-dock",
    "lang", "logo-custom", "accent-set", "hubar-shape", BOX_TONE_KEY,
    "accent-bg", "accent-bg-mix", "accent-bg-motion", "bg-backdrop", "bg-media",
    "accent-bg-style", "accent-bg-dir", "accent-bg-angle", "accent-bg-speed",
    "accent-bg-grain", "glass-tint", "bar-mode", "stars", "stars-rate",
    "bg-media-on", "clock-format", "nav-align", "entrance-style", "entrance-shuffle", "entrance-ending", LOOK_KEY, ...PRSM_KEYS, ...FLOW_KEYS, ...XMAS_KEYS, ...CYBER_SOUND_KEYS, SEASON_OFF_KEY, PERF_MEASURE_KEY, MOTION_KEY,
    TABLET_WINDOWS_KEY, SETUP_KEY, ABOUT_CTRL_VERSION_KEY, ABOUT_EXTRA_VISITOR_KEY, ...expandableApps.map(appMaxKey), ...navItems.filter((i) => i.href !== "/").map((i) => appRectKey(i.href)),
    ...accentSets.map((s) => `accent-element-${s.key}`),
    ...themes.map((t) => lookColorsKey(t.id)),
    ...themes.map((t) => lookPaletteKey(t.id)),
  ];
  try {
    for (const k of keys) localStorage.removeItem(k);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && (k.startsWith("app-max:") || k.startsWith("app-rect:"))) localStorage.removeItem(k);
    }
  } catch {}
  window.location.reload();
}

export default function ControlPanel({ changelog }: { changelog: string }) {
  const t = useLocalized(ui);
  const barT = useLocalized(barModeUi);
  const clockT = useLocalized(clockUi);
  const showCtrlVersion = useShowCtrlVersion();
  const alignT = useLocalized(navAlignUi);
  const tabT = useLocalized(tabletUi);
  const motionT = useLocalized(motionLevelUi);
  const lite = useLiteMode();
  const tablet = useIsTablet();
  const [visiblePanel, setVisiblePanel] = useState<PanelView>("none");
  const open = visiblePanel === "controls";
  const customOpen = visiblePanel === "customize";
  const playerOpen = visiblePanel === "player";
  const launcherOpen = visiblePanel === "launcher";
  const visiblePanelRef = useRef<PanelView>("none");
  useEffect(() => { visiblePanelRef.current = visiblePanel; }, [visiblePanel]);

  const [logOpen, setLogOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [everCustom, setEverCustom] = useState(false);
  const [everLauncher, setEverLauncher] = useState(false);
  const [everPlayer, setEverPlayer] = useState(false);
  const closeReset = useCallback(() => setResetOpen(false), []);
  const customBar = !!useLookTheme().customBar;
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const compact = useCompact();

  const navigateTo = useCallback((next: PanelView) => {
    if (next === "customize") {
      setEverCustom(true);
      preloadLogos(true);
    } else if (next === "launcher") setEverLauncher(true);
    else if (next === "player" || (next === "controls" && isCompact())) setEverPlayer(true);
    setVisiblePanel(next);
  }, []);

  useEffect(() => {
    if (readSavedTrack()) setEverPlayer(true);
    if (isLowRamDevice() || document.documentElement.classList.contains("lite-mode")) return;
    const warm = () => {
      void preloadLauncher().then(() => setEverLauncher(true));
      void preloadCustomPanel().then(() => setEverCustom(true));
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 600 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(warm, 250);
    return () => clearTimeout(t);
  }, []);

  useInert(panelRef, !open);
  usePanelFit(panelRef, scrollRef, Infinity, displayZoom, open);

  useEffect(() => {
    const toggle = (view: Exclude<PanelView, "none">) =>
      navigateTo(visiblePanelRef.current === view ? "none" : view);
    const onControls = () => toggle("controls");
    const onPlayer = () => toggle("player");
    const onCustom = () => toggle("customize");
    const onLauncher = () => toggle("launcher");
    window.addEventListener(PANEL_EVT, onControls);
    window.addEventListener(CUSTOM_EVT, onCustom);
    window.addEventListener(MUSIC_EVT, onPlayer);
    window.addEventListener(LAUNCHER_EVT, onLauncher);
    return () => {
      window.removeEventListener(PANEL_EVT, onControls);
      window.removeEventListener(CUSTOM_EVT, onCustom);
      window.removeEventListener(MUSIC_EVT, onPlayer);
      window.removeEventListener(LAUNCHER_EVT, onLauncher);
    };
  }, []);

  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [open]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(PANEL_STATE_EVT, { detail: visiblePanel }));
  }, [visiblePanel]);

  useEffect(() => {
    if (visiblePanel !== "player" && visiblePanel !== "controls") return;
    const idOf = (v: PanelView) => (v === "player" ? "music-player" : "control-panel");
    const other: PanelView = visiblePanel === "player" ? "controls" : "player";
    const from = document.getElementById(idOf(visiblePanel));
    const to = document.getElementById(idOf(other));
    if (!from || !to) return;

    const dir = visiblePanel === "player" ? -1 : 1;
    const PROPS = ["transition", "visibility", "opacity", "transform"];
    const clear = (el: HTMLElement) => PROPS.forEach((k) => el.style.removeProperty(k));
    let start: { x: number; y: number; target: Element } | null = null;
    let mode: "switch" | "close" | null = null;
    let progress = 0;
    let width = 1;

    const barAbove = () => !!document.querySelector(".statusbar--top");
    const scrolls = (el: Element | null, up: boolean) => {
      for (let n = el; n && n !== from.parentElement; n = n.parentElement) {
        if (n.scrollHeight <= n.clientHeight + 1) continue;
        const flow = getComputedStyle(n).overflowY;
        if (flow !== "auto" && flow !== "scroll") continue;
        if (up ? n.scrollTop < n.scrollHeight - n.clientHeight - 1 : n.scrollTop > 0) return true;
      }
      return false;
    };

    const onStart = (e: TouchEvent) => {
      const target = e.target as Element;
      if (!isCompact() || e.touches.length !== 1 || target.closest?.(SWIPE_IGNORE)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, target };
      mode = null;
      progress = 0;
    };
    const onMove = (e: TouchEvent) => {
      if (!start) return;
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      const toBar = barAbove() ? -1 : 1;

      if (!mode) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        const sideways = Math.abs(dx) > Math.abs(dy) * 1.2;
        const vertical = Math.abs(dy) > Math.abs(dx) * 1.2;
        if (sideways && dx * dir > 0) {
          mode = "switch";
          width = from.getBoundingClientRect().width || 1;
          to.style.transition = "none";
          to.style.visibility = "visible";
        } else if (vertical && dy * toBar > 0 && !scrolls(start.target, dy < 0)) {
          mode = "close";
        } else {
          start = null;
          return;
        }
        from.style.transition = "none";
      }

      if (e.cancelable) e.preventDefault();

      if (mode === "close") {
        progress = Math.min(1, Math.max(0, (dy * toBar) / CLOSE_FULL));
        from.style.transform = `translateY(${(toBar * progress * CLOSE_TRAVEL).toFixed(1)}px)`;
        from.style.opacity = String(1 - progress);
        return;
      }
      progress = Math.min(1, Math.max(0, (dx * dir) / width));
      from.style.transform = `translateX(${(dir * progress * width).toFixed(1)}px)`;
      from.style.opacity = String(1 - progress);
      to.style.transform = `translateX(${(-dir * (1 - progress) * (width + 16)).toFixed(1)}px)`;
      to.style.opacity = String(progress);
    };
    const onEnd = () => {
      if (!start) return;
      start = null;
      const was = mode;
      mode = null;
      if (!was) return;
      if (progress < 0.35) {
        clear(from);
        clear(to);
        return;
      }
      if (was === "close") {
        navigateTo("none");
        requestAnimationFrame(() => clear(from));
        return;
      }
      from.style.transition = "transform 0.2s ease, opacity 0.2s ease";
      from.style.transform = `translateX(${dir * (width + 16)}px)`;
      from.style.opacity = "0";
      setTimeout(() => clear(from), 260);
      navigateTo(other);
      requestAnimationFrame(() => clear(to));
    };

    from.addEventListener("touchstart", onStart, { passive: true });
    from.addEventListener("touchmove", onMove, { passive: false });
    from.addEventListener("touchend", onEnd);
    from.addEventListener("touchcancel", onEnd);
    return () => {
      from.removeEventListener("touchstart", onStart);
      from.removeEventListener("touchmove", onMove);
      from.removeEventListener("touchend", onEnd);
      from.removeEventListener("touchcancel", onEnd);
    };
  }, [visiblePanel]);

  useEffect(() => {
    if (visiblePanel === "none") return;
    const isOutside = (t: Node) =>
      !(t as Element).closest?.(".control-panel") &&
      !(t as Element).closest?.(".hubar-trigger") &&
      !(t as Element).closest?.(".status-clock") &&
      !(t as Element).closest?.(".lang-switch") &&
      !(t as Element).closest?.(".hubar-nowplaying-group") &&
      !(t as Element).closest?.(".statusbar-track, .statusbar-rest") &&
      !(t as Element).closest?.(".desktop-icon--system") &&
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

  return (
    <>
      <div
        id="control-panel"
        ref={panelRef}
        className={`control-panel${open ? " control-panel--open" : ""}`}
        role="dialog"
        aria-label={t.siteControls}
      >
        <div className="panel-head">
          <h2 className="h-with-icon panel-title">
            <Icon name="gear" size={18} />
            <span className="panel-title-text">{t.controls}</span>
          </h2>
          <div className="panel-head-actions">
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
                <Icon name="leaf" size={15} />
                {t.liteMode}
              </dt>
              <dd className="dd-row">
                <LiteModeToggle />
                <span className="info-tip" tabIndex={0} aria-label={t.aboutLite} data-tip={t.liteTip}>
                  <Icon name="infoFilled" size={17} />
                </span>
              </dd>
            </div>

            <div className="glance-row--motion">
              <dt>
                <Icon name="playDotted" size={15} />
                {motionT.title}
              </dt>
              <dd className="dd-row">
                <MotionLevelControl />
                <span
                  className="info-tip"
                  tabIndex={0}
                  aria-label={motionT.about}
                  data-tip={lite ? motionT.liteOn : motionT.tip}
                >
                  <Icon name="infoFilled" size={17} />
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
                  <Icon name="infoFilled" size={17} />
                </span>
              </dd>
            </div>

            {!customBar && (
              <div className="glance-row--bars">
                <dt>
                  <Icon name="bars" size={15} />
                  {barT.mode}
                  <span className="info-tip" tabIndex={0} aria-label={barT.aboutMode} data-tip={barT.modeTip}>
                    <Icon name="infoFilled" size={17} />
                  </span>
                </dt>
                <dd className="dd-row">
                  <BarModeControl />
                </dd>
              </div>
            )}

            {!compact && (
              <div className="glance-row--dock">
                <dt>
                  <Icon name="target" size={15} />
                  {t.huBarPosition}
                </dt>
                <dd className="dd-row">
                  <DockControl />
                </dd>
              </div>
            )}

            <div className="glance-row--align">
              <dt>
                <Icon name="route" size={15} />
                {alignT.align}
              </dt>
              <dd className="dd-row">
                <NavAlignControl />
              </dd>
            </div>

            {tablet && (
              <div className="glance-row--tablet">
                <dt>
                  <Icon name="os" size={15} />
                  {tabT.title}
                </dt>
                <dd className="dd-row">
                  <TabletWindowsControl />
                  <span className="info-tip" tabIndex={0} aria-label={tabT.about} data-tip={tabT.tip}>
                    <Icon name="infoFilled" size={17} />
                  </span>
                </dd>
              </div>
            )}

            <div className="glance-row--clock">
              <dt>
                <Icon name="clock" size={15} />
                {clockT.clock}
              </dt>
              <dd className="dd-row">
                <ClockFormatControl />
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

        </div>

        {showCtrlVersion && <p className="panel-version">{siteVersion}</p>}
      </div>

      {everCustom && (
        <Suspense fallback={null}>
          <CustomPanel
            open={customOpen}
            onClose={() => navigateTo("none")}
          />
        </Suspense>
      )}

      {everLauncher && (
        <Suspense fallback={null}>
          <Launcher
            open={launcherOpen}
            onClose={() => navigateTo("none")}
            onChangelog={() => {
              navigateTo("none");
              setLogOpen(true);
            }}
          />
        </Suspense>
      )}

      {logOpen && (
        <ChangelogDialog
          open={logOpen}
          onClose={() => setLogOpen(false)}
          changelog={changelog}
        />
      )}

      {resetOpen && (
        <ConfirmDialog
          open={resetOpen}
          title={t.resetTitle}
          message={t.resetWarning}
          confirmLabel={t.resetConfirm}
          cancelLabel={t.cancel}
          onConfirm={resetAllToDefault}
          onClose={closeReset}
        />
      )}

      {everPlayer && (
        <Suspense fallback={null}>
          <MusicPlayer
            open={playerOpen}
            onDismiss={() => navigateTo("none")}
          />
        </Suspense>
      )}
    </>
  );
}
