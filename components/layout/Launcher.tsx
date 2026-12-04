import { useRef } from "react";
import Icon from "../ui/Icons";
import { useWindows } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";
import { navItems } from "@/lib/configs/nav.config";
import { useLocalized } from "@/lib/i18n";
import { desktopUi, launcherUi as ui } from "@/lib/ui-strings";
import { openSys } from "@/lib/sysWindows";
import { openSwitcher, toggleControlPanel, toggleCustomPanel, toggleMusicPlayer } from "@/lib/panels";
import { useCompact } from "@/lib/functions/useHuBarFit";
import { useInert } from "@/lib/functions/useInert";

interface Entry {
  key: string;
  icon: string;
  label: string;
  system?: boolean;
  running?: boolean;
  run: (from: Element) => void;
}

export default function Launcher({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useLocalized(ui);
  const d = useLocalized(desktopUi);
  const lang = useLang();
  const wm = useWindows();
  const compact = useCompact();
  const panelRef = useRef<HTMLDivElement>(null);
  useInert(panelRef, !open);

  const views: Entry[] = navItems
    .filter((i) => i.href !== "/")
    .map((i) => ({
      key: i.href,
      icon: i.icon,
      label: i.label[lang],
      running: wm.isOpen(i.href),
      run: (from) => {
        onClose();
        wm.launch(i.href, { from });
      },
    }));

  const actions: Entry[] = [
    { key: "music", icon: "music", label: d.music, system: true, run: () => toggleMusicPlayer() },
    { key: "customize", icon: "wallBrush", label: d.customize, system: true, run: () => toggleCustomPanel() },
    { key: "controls", icon: "gear", label: d.controls, system: true, run: () => toggleControlPanel() },
    {
      key: "about",
      icon: "info",
      label: d.about,
      system: true,
      run: () => {
        onClose();
        openSys("about");
      },
    },
  ];

  const tile = (e: Entry) => (
    <button
      key={e.key}
      type="button"
      className="launcher-app"
      data-entry={e.key}
      data-running={e.running ? "" : undefined}
      onClick={(ev) => e.run(ev.currentTarget)}
    >
      <span className={`desktop-icon-tile${e.system ? " launcher-tile--system" : ""}`} aria-hidden="true">
        <Icon name={e.icon} size={24} weight="Filled" />
      </span>
      <span className="launcher-app-label">{e.label}</span>
    </button>
  );

  const openCount = wm.wins.filter((w) => !w.closing).length;

  return (
    <div
      id="launcher-panel"
      ref={panelRef}
      className={`control-panel launcher-panel${open ? " control-panel--open" : ""}`}
      role="dialog"
      aria-label={t.title}
    >
      <div className="panel-head">
        <h2 className="h-with-icon panel-title">
          <Icon name="borderAll" size={18} />
          <span className="panel-title-text">{t.title}</span>
        </h2>
      </div>

      <div className="launcher-scroll">
        <p className="launcher-label">{t.views}</p>
        <div className="launcher-grid">{views.map(tile)}</div>
        <p className="launcher-label">{t.actions}</p>
        <div className="launcher-grid">{actions.map(tile)}</div>
      </div>

      <div className="launcher-foot">
        <button
          type="button"
          className="launcher-desktop"
          onClick={() => {
            onClose();
            wm.showDesktop();
          }}
        >
          <Icon name="display" size={16} />
          {wm.desktopShown ? t.restoreWindows : t.showDesktop}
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
          <span className="launcher-keys">{t.shortcut}</span>
        )}
      </div>
    </div>
  );
}
