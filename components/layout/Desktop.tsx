import { useEffect, useMemo } from "react";
import Icon from "../ui/Icons";
import StackLink from "./StackLink";
import VideoBackground from "./VideoBackground";
import Fireworks from "./Fireworks";
import { useWindows } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";
import { useNavItems } from "@/lib/functions/useServerApps";
import { siteName } from "@/lib/configs/site.config";
import { useLocalized } from "@/lib/i18n";
import { desktopUi } from "@/lib/ui-strings";
import { useWindowed } from "@/lib/functions/useWindowed";
import { justPlayedDeferredSound, playCyberSound } from "../themes/cyber/sound";

const HOME = "/";

export default function Desktop() {
  const wm = useWindows();
  const active = wm.focused === null;
  const covered = wm.wins.some((w) => !w.minimized && !w.closing);
  const full = !useWindowed();
  const lang = useLang();
  const t = useLocalized(desktopUi);
  const nav = useNavItems();
  const apps = useMemo(() => nav.filter((i) => i.href !== HOME), [nav]);

  useEffect(() => {
    if (!active) return;
    document.documentElement.classList.add("no-scroll");
    return () => document.documentElement.classList.remove("no-scroll");
  }, [active]);

  return (
    <div
      className={`desktop${active ? " desktop--active" : ""}`}
      inert={!active && full ? true : undefined}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("a, button")) return;
        if (!active) wm.focus(null);
        if (e.button === 0 && !justPlayedDeferredSound() && !document.querySelector(".control-panel--open")) {
          playCyberSound("ding");
        }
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
      </nav>

      {active && <h1 className="sr-only">{siteName}</h1>}
    </div>
  );
}
