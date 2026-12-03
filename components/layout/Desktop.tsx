import { useEffect } from "react";
import Icon from "../ui/Icons";
import StackLink from "./StackLink";
import VideoBackground from "./VideoBackground";
import Fireworks from "./Fireworks";
import { useWindows } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";
import { navItems } from "@/lib/configs/nav.config";
import { siteName } from "@/lib/configs/site.config";
import { useLocalized } from "@/lib/i18n";
import { desktopUi } from "@/lib/ui-strings";
import { useWindowed } from "@/lib/functions/useWindowed";
import { toggleControlPanel, toggleCustomPanel, toggleMusicPlayer, usePanelView } from "@/lib/panels";
import { openSys, useSysOpen } from "@/lib/sysWindows";

const HOME = "/";
const apps = navItems.filter((i) => i.href !== HOME);

export default function Desktop() {
  const wm = useWindows();
  const active = wm.focused === null;
  const covered = wm.wins.some((w) => !w.minimized && !w.closing);
  const full = !useWindowed();
  const lang = useLang();
  const t = useLocalized(desktopUi);
  const view = usePanelView();
  const aboutOpen = useSysOpen("about");

  useEffect(() => {
    if (!active) return;
    document.documentElement.classList.add("no-scroll");
    return () => document.documentElement.classList.remove("no-scroll");
  }, [active]);

  const system: { key: string; icon: string; label: string; on: boolean; run: () => void }[] = [
    { key: "player", icon: "music", label: t.music, on: view === "player", run: toggleMusicPlayer },
    { key: "customize", icon: "wallBrush", label: t.customize, on: view === "customize", run: toggleCustomPanel },
    { key: "controls", icon: "gear", label: t.controls, on: view === "controls", run: toggleControlPanel },
    { key: "about", icon: "info", label: t.about, on: aboutOpen, run: () => openSys("about") },
  ];

  return (
    <div
      className={`desktop${active ? " desktop--active" : ""}`}
      inert={!active && full ? true : undefined}
      onPointerDown={(e) => {
        if (!active && !(e.target as Element).closest("a, button")) wm.focus(null);
      }}
    >
      {(active || !full) && <VideoBackground hold={covered && !(active && full)} />}
      <Fireworks />

      <nav className="desktop-icons" aria-label={t.apps}>
        {apps.map((app) => (
          <StackLink
            key={app.href}
            href={app.href}
            className={`desktop-icon${wm.wins.some((w) => w.href === app.href && !w.minimized && !w.closing) ? " desktop-icon--out" : ""}`}
            data-app={app.href}
            data-running={wm.isOpen(app.href) ? "" : undefined}
            aria-current={wm.focused === app.href ? "page" : undefined}
          >
            <span className="desktop-icon-tile" aria-hidden="true">
              <Icon name={app.icon} size={26} weight="Filled" />
            </span>
            <span className="desktop-icon-label">{app.label[lang]}</span>
          </StackLink>
        ))}
        {system.map((s) => (
          <button
            key={s.key}
            type="button"
            className="desktop-icon desktop-icon--system"
            aria-pressed={s.on}
            onClick={s.run}
          >
            <span className="desktop-icon-tile" aria-hidden="true">
              <Icon name={s.icon} size={26} weight="Filled" />
            </span>
            <span className="desktop-icon-label">{s.label}</span>
          </button>
        ))}
      </nav>

      {active && <h1 className="sr-only">{siteName}</h1>}
    </div>
  );
}
