import { useEffect, useRef, useState } from "react";
import Icon from "../ui/Icons";
import StackLink from "./StackLink";
import SiteFooter from "./SiteFooter";
import VideoBackground from "./VideoBackground";
import Fireworks from "./Fireworks";
import { useWindows } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";
import { navItems } from "@/lib/configs/nav.config";
import { site as siteConfig, siteName } from "@/lib/configs/site.config";
import { homeEyebrow } from "@/lib/configs/home.config";
import { useLocalized } from "@/lib/i18n";
import { desktopUi, homePageUi } from "@/lib/ui-strings";
import { useWindowed } from "@/lib/functions/useWindowed";
import { toggleControlPanel, toggleCustomPanel, toggleMusicPlayer, usePanelView, type PanelView } from "@/lib/panels";

const HOME = "/";
const apps = navItems.filter((i) => i.href !== HOME);

export default function Desktop() {
  const wm = useWindows();
  const active = wm.focused === null;
  const covered = wm.wins.some((w) => !w.minimized && !w.closing);
  const full = !useWindowed();
  const lang = useLang();
  const t = useLocalized(desktopUi);
  const home = useLocalized(homePageUi);
  const site = useLocalized(siteConfig);
  const view = usePanelView();

  useEffect(() => {
    if (!active) return;
    document.documentElement.classList.add("no-scroll");
    return () => document.documentElement.classList.remove("no-scroll");
  }, [active]);

  const system: { key: Exclude<PanelView, "none">; icon: string; label: string; run: () => void }[] = [
    { key: "player", icon: "music", label: t.music, run: toggleMusicPlayer },
    { key: "customize", icon: "wallBrush", label: t.customize, run: toggleCustomPanel },
    { key: "controls", icon: "gear", label: t.controls, run: toggleControlPanel },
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
            className="desktop-icon"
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
            aria-pressed={view === s.key}
            onClick={s.run}
          >
            <span className="desktop-icon-tile" aria-hidden="true">
              <Icon name={s.icon} size={26} weight="Filled" />
            </span>
            <span className="desktop-icon-label">{s.label}</span>
          </button>
        ))}
      </nav>

      {active && <Greeting greeting={home.greeting} tagline={site.tagline} />}
      {active && <SiteFooter />}
    </div>
  );
}

function Greeting({ greeting, tagline }: { greeting: string; tagline: string }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [titleW, setTitleW] = useState<number | null>(null);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const measure = () => setTitleW(el.getBoundingClientRect().width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="hero hero--bottom desktop-hero reveal">
      <p className="eyebrow">{homeEyebrow}</p>
      <h1 ref={titleRef} className="hero-title">
        {greeting} <span className="gradient-text">{siteName}</span>
      </h1>
      <p className="hero-copy" style={titleW ? { maxWidth: titleW } : undefined}>
        {tagline}
      </p>
    </section>
  );
}
