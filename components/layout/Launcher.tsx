import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icons";
import { useWindows } from "./WindowManager";
import { setLiteMode, useLiteMode } from "../controls/LiteMode";
import { setThemeMode, THEME_EVT } from "../controls/ThemeToggle";
import { useLookTheme } from "@/lib/look";
import { useLocalized } from "@/lib/i18n";
import { desktopUi, launcherUi as ui } from "@/lib/ui-strings";
import { openSys } from "@/lib/sysWindows";
import { openSwitcher, toggleControlPanel, toggleCustomPanel, toggleMusicPlayer } from "@/lib/panels";
import { useCompact } from "@/lib/functions/useHuBarFit";
import { useInert } from "@/lib/functions/useInert";
import { playCyberSoundAndWait } from "../themes/cyber/sound";

interface ActionEntry {
  key: string;
  icon: string;
  label: string;
  active?: boolean;
  disabled?: boolean;
  run: () => void;
}

function useIsLight(): boolean {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const read = () => setLight(document.documentElement.dataset.theme === "light");
    read();
    window.addEventListener(THEME_EVT, read);
    return () => window.removeEventListener(THEME_EVT, read);
  }, []);
  return light;
}

export default function Launcher({
  open,
  onClose,
  onChangelog,
}: {
  open: boolean;
  onClose: () => void;
  onChangelog: () => void;
}) {
  const t = useLocalized(ui);
  const d = useLocalized(desktopUi);
  const wm = useWindows();
  const compact = useCompact();
  const light = useIsLight();
  const lite = useLiteMode();
  const schemeLocked = !!useLookTheme().scheme;
  const panelRef = useRef<HTMLDivElement>(null);
  useInert(panelRef, !open);
  const [shutdownPhase, setShutdownPhase] = useState<"idle" | "closing" | "off">("idle");
  const shutdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (shutdownTimerRef.current) clearTimeout(shutdownTimerRef.current);
  }, []);

  const shutDown = async () => {
    if (shutdownPhase !== "idle") return;
    onClose();
    wm.closeAll();
    document.querySelectorAll("audio, video").forEach((m) => (m as HTMLMediaElement).pause());
    setShutdownPhase("closing");
    const minBeat = new Promise<void>((r) => {
      shutdownTimerRef.current = setTimeout(r, 1500);
    });
    await Promise.all([minBeat, playCyberSoundAndWait("shutdown", 2600)]);
    try {
      window.open("", "_self");
      window.close();
    } catch {}
    try {
      window.close();
    } catch {}
    setShutdownPhase("off");
  };

  const openCount = wm.wins.filter((w) => !w.closing).length;

  const tools: ActionEntry[] = [
    { key: "music", icon: "music", label: d.music, run: () => toggleMusicPlayer() },
    { key: "customize", icon: "wallBrush", label: d.customize, run: () => toggleCustomPanel() },
    { key: "controls", icon: "gear", label: d.controls, run: () => toggleControlPanel() },
    {
      key: "about",
      icon: "about",
      label: d.about,
      run: () => {
        onClose();
        openSys("about");
      },
    },
  ];

  const quick: ActionEntry[] = [
    {
      key: "scheme",
      icon: light ? "sun" : "moon",
      label: light ? t.lightMode : t.darkMode,
      disabled: schemeLocked,
      run: () => setThemeMode(light ? "dark" : "light"),
    },
    {
      key: "lite",
      icon: "bolt",
      label: t.liteMode,
      active: lite,
      run: () => setLiteMode(!lite),
    },
    {
      key: "desktop",
      icon: "display",
      label: wm.desktopShown ? t.restoreWindows : t.showDesktop,
      active: wm.desktopShown,
      run: () => {
        onClose();
        wm.showDesktop();
      },
    },
    {
      key: "close-all",
      icon: "close",
      label: t.closeAll,
      disabled: openCount === 0,
      run: () => {
        onClose();
        wm.closeAll();
      },
    },
  ];

  const tile = (e: ActionEntry, plain?: boolean) => (
    <button
      key={e.key}
      type="button"
      className="launcher-app"
      data-entry={e.key}
      aria-pressed={e.active !== undefined ? e.active : undefined}
      disabled={e.disabled}
      onClick={e.run}
    >
      <span className={`desktop-icon-tile${e.active ? "" : " launcher-tile--system"}`} aria-hidden="true">
        <Icon name={e.icon} size={24} weight="Filled" plain={plain} />
      </span>
      <span className="launcher-app-label">{e.label}</span>
    </button>
  );

  return (
    <div
      id="launcher-panel"
      ref={panelRef}
      className={`control-panel launcher-panel${open ? " control-panel--open" : ""}`}
      role="dialog"
      aria-label={t.title}
    >
      <div className="panel-head">
        <h2 className="panel-title">
          <span className="panel-title-text">{t.title}</span>
        </h2>
      </div>

      <div className="launcher-scroll">
        <p className="launcher-label">{t.actions}</p>
        <div className="launcher-grid">{tools.map((e) => tile(e))}</div>
        <p className="launcher-label">{t.quick}</p>
        <div className="launcher-grid">{quick.map((e) => tile(e, true))}</div>
      </div>

      <div className="launcher-foot">
        <button
          type="button"
          className="launcher-desktop"
          onClick={() => {
            onClose();
            onChangelog();
          }}
        >
          <Icon name="blog" size={16} />
          {t.changelog}
        </button>
        {compact ? (
          <button
            type="button"
            className="launcher-desktop"
            onClick={() => {
              onClose();
              openSwitcher();
            }}
          >
            <Icon name="layers" size={16} />
            {t.openApps}
            {openCount > 0 && <span className="launcher-count">{openCount}</span>}
          </button>
        ) : (
          <button
            type="button"
            className="launcher-desktop launcher-shutdown"
            onClick={shutDown}
          >
            <Icon name="power" size={16} />
            {t.shutDown}
          </button>
        )}
      </div>
      {shutdownPhase !== "idle" &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`shutdown-veil${shutdownPhase === "closing" ? " shutdown-veil--closing" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={t.shutDown}
          >
            <div className="shutdown-box">
              {shutdownPhase === "closing" ? (
                <div className="shutdown-progress">
                  <span className="shutdown-spinner" aria-hidden="true" />
                  <span className="shutdown-msg">{t.shuttingDownProgress}</span>
                </div>
              ) : (
                <>
                  <span className="shutdown-msg">{t.shuttingDown}</span>
                  <button
                    type="button"
                    className="shutdown-wake"
                    onClick={() => window.location.reload()}
                  >
                    <Icon name="power" size={20} />
                    <span>{t.powerOn}</span>
                  </button>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
