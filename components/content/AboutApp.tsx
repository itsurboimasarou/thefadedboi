import { useCallback, useEffect, useState, version as reactVersion, type ReactNode } from "react";
import Icon from "../ui/Icons";
import SysWindow from "../layout/SysWindow";
import SiteFooter from "../layout/SiteFooter";
import { useWindows } from "../layout/WindowManager";
import { useLogo } from "../controls/LogoSwitch";
import { useAccent, useAccentSet } from "../controls/AccentSwitch";
import { THEME_EVT, type Theme } from "../controls/ThemeToggle";
import { siteHandle, siteName, siteVersion } from "@/lib/configs/site.config";
import { useLookTheme, useThemeAccent } from "@/lib/look";
import { useGpu } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { aboutUi as ui } from "@/lib/ui-strings";
import { closeSys, openSys, useSysOpen } from "@/lib/sysWindows";
import { useWindowed } from "@/lib/functions/useWindowed";
import { formatBytes, useSystemInfo, type OsFamily, type Usage } from "@/lib/functions/useSystemInfo";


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
  const { wins } = useWindows();
  const windowed = useWindowed();
  const open = wins.filter((w) => !w.closing).length;
  const nextVersion = typeof window !== "undefined" ? (window as Window & { next?: { version?: string } }).next?.version : undefined;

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
    <SysWindow icon="info" title={t.title} onClose={close} className="about-window" footer={footer}>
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
              {themeAccent ? `${look.name} · ${t.themeColors}` : `${set.label} · ${accent?.label}`}
            </Line>
            <Line icon="os" label={t.apps}>{t.open(open, windowed)}</Line>
            <Line icon="clock" label={t.uptime}>{t.duration(uptime)}</Line>
          </Section>

          {info && (
            <Section title={t.visitor}>
              <Line icon={OS_ICON[info.family]} label={t.os}>{info.os}</Line>
              <Line icon="globe" label={t.browser}>{info.browser}</Line>
              <Line icon="display" label={t.display}>{info.display}</Line>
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
