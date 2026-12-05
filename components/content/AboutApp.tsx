import { useCallback, useEffect, useRef, useState, version as reactVersion, type ReactNode } from "react";
import Icon from "../ui/Icons";
import SysWindow from "../layout/SysWindow";
import SiteFooter from "../layout/SiteFooter";
import { useWindows } from "../layout/WindowManager";
import { useLogo } from "../controls/LogoSwitch";
import { useAccent, useAccentSet } from "../controls/AccentSwitch";
import { THEME_EVT, type Theme } from "../controls/ThemeToggle";
import { siteHandle, siteName, siteVersion } from "@/lib/configs/site.config";
import { useLookTheme, usePalette, useThemeAccent } from "@/lib/look";
import { useLang } from "../controls/LangSwitch";
import { useGpu } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { aboutUi as ui } from "@/lib/ui-strings";
import { closeSys, openSys, useSysOpen } from "@/lib/sysWindows";
import { createSetting } from "@/lib/setting";
import { useWindowed } from "@/lib/functions/useWindowed";
import { formatBytes, useSystemInfo, type OsFamily, type Usage } from "@/lib/functions/useSystemInfo";

export const ABOUT_CTRL_VERSION_KEY = "about-ctrl-version";
export const ABOUT_EXTRA_VISITOR_KEY = "about-extra-visitor";

const ctrlVersionSetting = createSetting<boolean>({
  key: ABOUT_CTRL_VERSION_KEY,
  event: "about-ctrl-version-change",
  fallback: true,
  parse: (raw) => (raw === null ? true : raw === "1"),
  serialize: (v) => (v ? "1" : "0"),
});

const extraVisitorSetting = createSetting<boolean>({
  key: ABOUT_EXTRA_VISITOR_KEY,
  event: "about-extra-visitor-change",
  fallback: false,
  parse: (raw) => raw === "1",
  serialize: (v) => (v ? "1" : "0"),
});

export const useShowCtrlVersion = ctrlVersionSetting.use;
export const useShowExtraVisitor = extraVisitorSetting.use;

const OS_ICON: Record<OsFamily, string> = {
  windows: "osWindows",
  apple: "osApple",
  android: "osAndroid",
  linux: "osLinux",
  chrome: "osChrome",
  other: "display",
};

function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    read();
    window.addEventListener(THEME_EVT, read);
    return () => window.removeEventListener(THEME_EVT, read);
  }, []);
  return theme;
}

function useUptime(): number {
  const [s, setS] = useState(0);
  useEffect(() => {
    const read = () => setS(Math.floor(performance.now() / 1000));
    read();
    const id = setInterval(read, 1000);
    return () => clearInterval(id);
  }, []);
  return s;
}

function Percent({ share, inverse }: { share: number; inverse?: boolean }) {
  const p = Math.round(share * 100);
  const level = inverse ? (p > 50 ? "ok" : p > 20 ? "warn" : "bad") : p <= 50 ? "ok" : p <= 80 ? "warn" : "bad";
  return <span className={`ff-pct ff-pct--${level}`}>{p}%</span>;
}

function UsageValue({ usage }: { usage: Usage }) {
  return (
    <>
      {formatBytes(usage.used)} / {formatBytes(usage.total)} (<Percent share={usage.used / usage.total} />)
    </>
  );
}

function Line({ icon, label, children }: { icon: string; label: string; children: ReactNode }) {
  return (
    <li className="ff-line" title={label}>
      <Icon name={icon} size={14} weight="Filled" />
      <span className="ff-arrow" aria-hidden="true">→</span>
      <span className="sr-only">{label}: </span>
      <span className="ff-value">{children}</span>
    </li>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="ff-section">
      <h3 className="ff-heading">
        <span>{title}</span>
      </h3>
      <ul className="ff-lines">{children}</ul>
    </section>
  );
}

export default function AboutApp() {
  const open = useSysOpen("about");
  return open ? <AboutWindow /> : null;
}

function AboutWindow() {
  const t = useLocalized(ui);
  const close = useCallback(() => closeSys("about"), []);
  const theme = useTheme();
  const logo = useLogo();
  const logoSrc = logo ? `/logos/${logo}` : theme === "dark" ? "/logo-light.png" : "/logo-dark.png";
  const info = useSystemInfo();
  const gpu = useGpu();
  const uptime = useUptime();
  const look = useLookTheme();
  const set = useAccentSet();
  const accentKey = useAccent();
  const accent = set.colors.find((c) => c.key === accentKey) ?? set.colors[0];
  const themeAccent = useThemeAccent();
  const lang = useLang();
  const variantKey = usePalette();
  const variant = look.palettes?.find((p) => p.key === variantKey)?.name[lang];
  const { wins } = useWindows();
  const windowed = useWindowed();
  const open = wins.filter((w) => !w.closing).length;
  const nextVersion = typeof window !== "undefined" ? (window as Window & { next?: { version?: string } }).next?.version : undefined;
  const showCtrlVersion = useShowCtrlVersion();
  const showExtraVisitor = useShowExtraVisitor();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", onDown, { capture: true });
    window.addEventListener("keydown", onKey, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
    };
  }, [menuOpen]);

  const actions = (
    <div className="sys-more-wrap" ref={menuRef}>
      <button
        type="button"
        className="app-bar-btn sys-more-btn"
        aria-label={t.moreOptions}
        data-tip={menuOpen ? undefined : t.moreOptions}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <circle cx="3.5" cy="8" r="1.25" fill="currentColor" />
          <circle cx="8" cy="8" r="1.25" fill="currentColor" />
          <circle cx="12.5" cy="8" r="1.25" fill="currentColor" />
        </svg>
      </button>
      {menuOpen && (
        <div className="sys-more-menu" role="menu" aria-label={t.moreOptions}>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showCtrlVersion}
            className="sys-more-item"
            onClick={() => ctrlVersionSetting.set(!showCtrlVersion)}
          >
            <span className="sys-more-check" aria-hidden="true">
              {showCtrlVersion && <Icon name="check" size={14} />}
            </span>
            <span>{t.showCtrlVersion}</span>
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showExtraVisitor}
            className="sys-more-item"
            onClick={() => extraVisitorSetting.set(!showExtraVisitor)}
          >
            <span className="sys-more-check" aria-hidden="true">
              {showExtraVisitor && <Icon name="check" size={14} />}
            </span>
            <span>{t.showExtraVisitor}</span>
          </button>
        </div>
      )}
    </div>
  );

  const footer = (
    <>
      <SiteFooter />
      <button
        type="button"
        className="text-btn ff-setup"
        onClick={() => {
          closeSys("about");
          openSys("setup");
        }}
      >
        <Icon name="spark" size={14} />
        {t.setup}
      </button>
    </>
  );

  return (
    <SysWindow icon="about" title={t.title} onClose={close} className="about-window" actions={actions} footer={footer}>
      <div className="ff">
        <img
          className={`ff-logo${logo ? " ff-logo--picked" : ""}`}
          src={logoSrc}
          alt={siteName}
          width={180}
          height={180}
          decoding="async"
          draggable={false}
        />

        <div className="ff-info">
          <p className="ff-title">
            <span className="ff-user">{siteName.replace(/\.$/, "")}</span>
            <span className="ff-at">@</span>
            <span className="ff-host">{siteHandle}</span>
          </p>

          <Section title={t.site}>
            <Line icon="tag" label={t.version}>{siteVersion}</Line>
            <Line icon="layers" label={t.platform}>
              {nextVersion ? `Next.js ${nextVersion}` : "Next.js"} · React {reactVersion}
            </Line>
            <Line icon="theme" label={t.look}>
              {look.name} ({theme === "dark" ? t.dark : t.light})
            </Line>
            <Line icon="colorSwatch" label={t.accent}>
              <span className="ff-swatch" aria-hidden="true" />
              {themeAccent ? `${look.name} · ${variant ?? t.themeColors}` : `${set.label} · ${accent?.label}`}
            </Line>
            <Line icon="os" label={t.apps}>{t.open(open, windowed)}</Line>
            <Line icon="clock" label={t.uptime}>{t.duration(uptime)}</Line>
          </Section>

          {info && (
            <Section title={t.visitor}>
              <Line icon={OS_ICON[info.family]} label={t.os}>{info.os}</Line>
              <Line icon="globe" label={t.browser}>{info.browser}</Line>
              <Line icon="display" label={t.display}>{info.display}</Line>
              {showExtraVisitor && (
                <>
                  {info.threads && (
                    <Line icon="chip" label={t.cpu}>
                      {t.threads(info.threads)}
                      {info.deviceMemory ? ` · ${info.deviceMemory} GiB` : ""}
                    </Line>
                  )}
                  {(gpu.name || gpu.renderer) && <Line icon="gpu" label={t.gpu}>{gpu.name ?? gpu.renderer}</Line>}
                  {info.heap && (
                    <Line icon="memory" label={t.memory}>
                      <UsageValue usage={info.heap} />
                    </Line>
                  )}
                  {info.storage && (
                    <Line icon="storage" label={t.storage}>
                      <UsageValue usage={info.storage} />
                    </Line>
                  )}
                  {info.battery && (
                    <Line icon="battery" label={t.battery}>
                      <Percent share={info.battery.level} inverse />
                      {info.battery.charging ? ` [${t.charging}]` : ""}
                    </Line>
                  )}
                  {info.network && <Line icon="route" label={t.network}>{info.network}</Line>}
                </>
              )}
              <Line icon="pin" label={t.locale}>
                {info.language} · {info.timezone}
              </Line>
            </Section>
          )}

          <p className="ff-palette" aria-hidden="true">
            {themeAccent
              ? [themeAccent[theme].accent, themeAccent[theme].soft, themeAccent[theme].contrast, "var(--ink)", "var(--ink-dim)"].map((c) => (
                  <span key={c} style={{ background: c }} />
                ))
              : set.colors.slice(0, 8).map((c) => <span key={c.key} style={{ background: c[theme].accent }} />)}
          </p>
        </div>
      </div>
    </SysWindow>
  );
}
