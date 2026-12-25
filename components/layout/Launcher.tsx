import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icons";
import { useWindows } from "./WindowManager";
import { setLiteMode, useLiteMode } from "../controls/LiteMode";
import { setThemeMode, useResolvedTheme } from "../controls/ThemeToggle";
import { useForcedScheme, useLook } from "@/lib/look";
import { useLang } from "../controls/LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { desktopUi, launcherUi as ui } from "@/lib/ui-strings";
import { siteName } from "@/lib/configs/site.config";
import { useNavItems, useServerApps } from "@/lib/functions/useServerApps";
import { openSys } from "@/lib/sysWindows";
import { toggleControlPanel, toggleCustomPanel, toggleMusicPlayer } from "@/lib/panels";
import { preloadCustomPanel, preloadMusicPlayer } from "@/lib/preload";
import { preloadLogos } from "@/lib/imagePreload";
import { prefetchRoute } from "@/lib/router";
import { useInert } from "@/lib/functions/useInert";
import { playCyberSoundAndWait } from "../themes/cyber/sound";


interface ActionEntry {
  key: string;
  href?: string;
  icon: string;
  label: string;
  active?: boolean;
  disabled?: boolean;
  plain?: boolean;
  warm?: () => void;
  run: (el?: HTMLElement | null) => void;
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
  const lang = useLang();
  const look = useLook();
  const isCyber = look === "cyber";
  const wm = useWindows();
  const serverApps = useServerApps();
  const nav = useNavItems();
  const light = useResolvedTheme() === "light";
  const lite = useLiteMode();
  const schemeLocked = !!useForcedScheme();
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useInert(panelRef, !open);
  const [query, setQuery] = useState("");
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);
  const [shutdownPhase, setShutdownPhase] = useState<"idle" | "closing" | "off">("idle");
  const [fullscreen, setFullscreen] = useState(false);
  const [fsSupported, setFsSupported] = useState(true);
  const shutdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitFullscreenEnabled?: boolean;
    };
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    setFsSupported(
      !!((doc.fullscreenEnabled && root.requestFullscreen) || (doc.webkitFullscreenEnabled && root.webkitRequestFullscreen))
    );
    const sync = () => setFullscreen(!!(doc.fullscreenElement || doc.webkitFullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const toggleFullscreen = () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => {});
      else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
    } else {
      if (root.requestFullscreen) void root.requestFullscreen().catch(() => {});
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    }
    onClose();
  };

  useEffect(() => () => {
    if (shutdownTimerRef.current) clearTimeout(shutdownTimerRef.current);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setPowerMenuOpen(false);
    }
  }, [open]);

  const shutDown = async () => {
    if (shutdownPhase !== "idle") return;
    setPowerMenuOpen(false);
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
    { key: "music", icon: "music", label: d.music, run: () => toggleMusicPlayer(), warm: preloadMusicPlayer },
    {
      key: "customize",
      icon: "wallBrush",
      label: d.customize,
      run: () => toggleCustomPanel(),
      warm: () => {
        void preloadCustomPanel();
        preloadLogos(true);
      },
    },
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
      plain: true,
      run: () => setThemeMode(light ? "dark" : "light"),
    },
    {
      key: "lite",
      icon: "bolt",
      label: t.liteMode,
      active: lite,
      plain: true,
      run: () => setLiteMode(!lite),
    },
    {
      key: "fullscreen",
      icon: fullscreen ? "exitFullscreen" : "fullscreen",
      label: fullscreen ? t.exitFullScreen : t.fullScreen,
      active: fullscreen,
      disabled: !fsSupported,
      plain: true,
      run: toggleFullscreen,
    },
    {
      key: "desktop",
      icon: "display",
      label: wm.desktopShown ? t.restoreWindows : t.showDesktop,
      active: wm.desktopShown,
      plain: true,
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
      plain: true,
      run: () => {
        onClose();
        wm.closeAll();
      },
    },
  ];

  const startApps: ActionEntry[] = useMemo(() => {
    const all = [...nav.filter((i) => i.href !== "/"), ...serverApps];
    return all.map((item) => ({
      key: `app:${item.href}`,
      href: item.href,
      icon: item.icon,
      label: item.label[lang],
      active: wm.focused === item.href,
      run: (el?: HTMLElement | null) => {
        onClose();
        wm.launch(item.href, { from: el });
      },
    }));
  }, [lang, nav, onClose, serverApps, wm]);

  const trimmedQuery = query.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    const pool: ActionEntry[] = [
      ...startApps,
      ...tools,
      ...quick.filter((q) => !q.disabled),
      {
        key: "changelog",
        icon: "blog",
        label: t.changelog,
        run: () => {
          onClose();
          onChangelog();
        },
      },
    ];
    return pool.filter((item) => item.label.toLowerCase().includes(trimmedQuery));
  }, [trimmedQuery, startApps, tools, quick, t.changelog, onClose, onChangelog]);

  const tile = (e: ActionEntry, plain?: boolean) => (
    <button
      key={e.key}
      type="button"
      className="launcher-app"
      data-entry={e.key}
      aria-pressed={e.active !== undefined ? e.active : undefined}
      disabled={e.disabled}
      onPointerEnter={() => { if (e.href) prefetchRoute(e.href); e.warm?.(); }}
      onFocus={() => { if (e.href) prefetchRoute(e.href); e.warm?.(); }}
      onClick={() => e.run()}
    >
      <span className={`desktop-icon-tile${e.active ? "" : " launcher-tile--system"}`} aria-hidden="true">
        <Icon name={e.icon} size={24} weight="Filled" plain={plain} />
      </span>
      <span className="launcher-app-label">{e.label}</span>
    </button>
  );

  const shutdownPortal =
    shutdownPhase !== "idle" &&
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
    );

  if (isCyber) {
    return (
      <div
        id="launcher-panel"
        ref={panelRef}
        className={`control-panel launcher-panel w7-start${open ? " control-panel--open" : ""}`}
        role="dialog"
        aria-label={t.title}
      >
        <div className="w7-start-shell">
          <div className="w7-start-left">
            <div className="w7-start-programs">
              {trimmedQuery ? (
                searchResults.length > 0 ? (
                  <div className="w7-start-list">
                    {searchResults.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className="w7-start-prog"
                        onPointerEnter={item.href ? () => prefetchRoute(item.href!) : undefined}
                        onFocus={item.href ? () => prefetchRoute(item.href!) : undefined}
                        onClick={(ev) => item.run(ev.currentTarget)}
                      >
                        <span className="w7-start-prog-icon" aria-hidden="true">
                          <Icon name={item.icon} size={28} weight="Filled" plain={item.plain} />
                        </span>
                        <span className="w7-start-prog-label">{item.label}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="w7-start-empty">{t.noResults}</p>
                )
              ) : (
                <div className="w7-start-list">
                  {tools.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className="w7-start-prog"
                      onPointerEnter={item.warm ? () => item.warm!() : undefined}
                      onFocus={item.warm ? () => item.warm!() : undefined}
                      onClick={(ev) => item.run(ev.currentTarget)}
                    >
                      <span className="w7-start-prog-icon" aria-hidden="true">
                        <Icon name={item.icon} size={30} weight="Filled" />
                      </span>
                      <span className="w7-start-prog-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="w7-start-search">
              <input
                ref={searchRef}
                type="text"
                className="w7-start-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults.length > 0) {
                    e.preventDefault();
                    searchResults[0].run();
                  }
                }}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
              />
              {query ? (
                <button
                  type="button"
                  className="w7-start-search-btn"
                  aria-label={t.clearSearch}
                  onClick={() => {
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                >
                  <Icon name="close" size={13} plain />
                </button>
              ) : (
                <span className="w7-start-search-icon" aria-hidden="true">
                  <Icon name="search" size={14} plain />
                </span>
              )}
            </div>
          </div>

          <div className="w7-start-right">
            <div className="w7-start-pfp" aria-hidden="true">
              <span className="w7-start-pfp-avatar">
                <Icon name="user" size={40} />
              </span>
              <span className="w7-start-pfp-frame" />
            </div>

            <div className="w7-start-places">
              <button
                type="button"
                className="w7-start-place w7-start-place--user"
                onClick={(ev) => {
                  onClose();
                  wm.launch("/about", { from: ev.currentTarget });
                }}
              >
                {siteName}
              </button>
              {quick.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`w7-start-place${item.active ? " w7-start-place--on" : ""}`}
                  aria-pressed={item.active !== undefined ? item.active : undefined}
                  disabled={item.disabled}
                  onClick={() => item.run()}
                >
                  <span>{item.label}</span>
                  {item.active && <span className="w7-start-place-dot" aria-hidden="true" />}
                </button>
              ))}
              <div className="w7-start-rule" aria-hidden="true" />
              <button
                type="button"
                className="w7-start-place"
                onClick={() => {
                  onClose();
                  onChangelog();
                }}
              >
                {t.changelog}
              </button>
            </div>

            <div className="w7-start-power-wrap">
              {powerMenuOpen && (
                <div className="w7-start-power-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="w7-start-power-item"
                    onClick={() => {
                      setPowerMenuOpen(false);
                      onClose();
                      wm.showDesktop();
                    }}
                  >
                    {wm.desktopShown ? t.restoreWindows : t.showDesktop}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="w7-start-power-item"
                    disabled={openCount === 0}
                    onClick={() => {
                      setPowerMenuOpen(false);
                      onClose();
                      wm.closeAll();
                    }}
                  >
                    {t.closeAll}
                  </button>
                </div>
              )}
              <div className="w7-start-power">
                <button
                  type="button"
                  className="w7-start-power-main"
                  onClick={shutDown}
                >
                  <Icon name="power" size={14} plain />
                  <span>{t.shutDown}</span>
                </button>
                <button
                  type="button"
                  className="w7-start-power-more"
                  aria-label={t.powerOptions}
                  aria-expanded={powerMenuOpen}
                  onClick={() => setPowerMenuOpen((v) => !v)}
                >
                  <span className="w7-start-power-arrow" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
        {shutdownPortal}
      </div>
    );
  }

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
        <button
          type="button"
          className="launcher-desktop launcher-shutdown"
          onClick={shutDown}
        >
          <Icon name="power" size={16} />
          {t.shutDown}
        </button>
      </div>
      {shutdownPortal}
    </div>
  );
}
