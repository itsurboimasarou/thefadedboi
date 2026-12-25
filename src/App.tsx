// CSS (theme CSS + theme fonts are loaded on demand via lib/themeAssets.ts)
import "./fonts.css";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/background.css";
import "@/styles/fireworks.css";
import "@/styles/layout.css";
import "@/styles/components.css";
import "@/styles/pages.css";
import "@/styles/app.css";
import "@/styles/modes.css";

import { lazy, Suspense, useEffect, useState } from "react";
import { useRouteMatch } from "@/lib/router";
import HuBar from "@/components/layout/HuBar";
import StatusBar from "@/components/layout/StatusBar";
import { useBarMode } from "@/components/controls/BarMode";
import { siteName, siteUrl, siteBanner, siteDescription } from "@/lib/configs/site.config";
import { themes } from "@/lib/configs/themes.config";
import EntranceLoader from "@/components/layout/EntranceLoader";
import useTips from "@/lib/functions/useTips";
import useCyberScrollbars from "@/lib/functions/useCyberScrollbars";
import { useThemeColor } from "@/lib/functions/useThemeColor";
import { afterEntrance } from "@/lib/functions/afterEntrance";
import ControlPanel from "@/components/layout/ControlPanel";
import { LangProvider } from "@/components/controls/LangSwitch";
import { useLiteMode } from "@/components/controls/LiteMode";
import { useStars } from "@/components/controls/StarMode";
import PageStackTransition from "@/components/layout/PageStackTransition";
import Desktop from "@/components/layout/Desktop";
import { SETUP_KEY, openSys, useSysOpen } from "@/lib/sysWindows";
import WindowManager, { WindowLayer } from "@/components/layout/WindowManager";
import { inSeasonNow, useLookTheme } from "@/lib/look";
import { useThemeAssets } from "@/lib/themeAssets";
import { useBackdropChoice } from "@/lib/backdrop";
import { PERF_DIALOG_EVT } from "@/lib/perf";
import { peekChangelog, preloadChangelog, preloadUiShell } from "@/lib/preload";
import PerfDialog from "@/components/content/PerfDialog";
import SetupWizard from "@/components/content/SetupWizard";
import AboutApp from "@/components/content/AboutApp";

const SeasonBulletin = lazy(() => import("@/components/controls/SeasonBulletin"));
const ShootingStars = lazy(() => import("@/components/layout/ShootingStars"));
const LuminatedBackdrop = lazy(() => import("@/components/layout/LuminatedBackdrop"));

function ActiveScene() {
  const { scene: Scene } = useLookTheme();
  return Scene ? (
    <Suspense fallback={null}>
      <Scene />
    </Suspense>
  ) : null;
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export default function App() {
  const route = useRouteMatch();
  return (
    <LangProvider>
      <WindowManager Component={route.Component} pageProps={route.pageProps}>
        <PageStackTransition>
          <AppShell />
        </PageStackTransition>
      </WindowManager>
    </LangProvider>
  );
}

function AppShell() {
  useTips();
  useCyberScrollbars();
  const barMode = useBarMode();
  const look = useLookTheme();
  useThemeAssets(look.id);
  const customBar = !!look.customBar;
  const themeColor = useThemeColor();
  const lite = useLiteMode();
  const backdropChoice = useBackdropChoice();
  const starsOn = useStars();
  const [changelog, setChangelog] = useState(() => peekChangelog());
  const setupOpen = useSysOpen("setup");
  const aboutOpen = useSysOpen("about");
  const [perfEver, setPerfEver] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const hasSeason = themes.some(inSeasonNow);

  useEffect(() => {
    preloadUiShell();
  }, []);

  useEffect(() => {
    const noop = () => {};
    const MENU_LIST_EXEMPT =
      '[aria-haspopup], [aria-expanded="true"], [role="option"], [role="menuitem"], [role="menuitemcheckbox"], .set-option, .player-album-option, .year-option, .sys-more-item, .w7-start-power-item';
    const onTouchEnd = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      requestAnimationFrame(() => {
        const el = document.activeElement;
        if (
          el instanceof HTMLElement &&
          !el.matches(MENU_LIST_EXEMPT) &&
          el.matches('button, a, summary, [role="button"], [role="switch"], [role="radio"], [role="tab"]')
        ) {
          el.blur();
        }
      });
    };
    document.addEventListener("touchstart", noop, { passive: true });
    window.addEventListener("pointerup", onTouchEnd, { passive: true });
    window.addEventListener("pointercancel", onTouchEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", noop);
      window.removeEventListener("pointerup", onTouchEnd);
      window.removeEventListener("pointercancel", onTouchEnd);
    };
  }, []);

  useEffect(() => {
    let seen = true;
    try {
      seen = !!localStorage.getItem(SETUP_KEY) || !!localStorage.getItem("important-notice-seen");
    } catch {}
    if (seen) return;
    return afterEntrance(() => openSys("setup"));
  }, []);

  useEffect(() => {
    const onPerf = () => setPerfEver(true);
    window.addEventListener(PERF_DIALOG_EVT, onPerf);
    return () => window.removeEventListener(PERF_DIALOG_EVT, onPerf);
  }, []);

  useEffect(() => {
    try {
      setOnboarded(!!localStorage.getItem(SETUP_KEY) || !!localStorage.getItem("important-notice-seen"));
    } catch {}
  }, [setupOpen]);

  useEffect(() => {
    let live = true;
    void preloadChangelog().then((text) => {
      if (live && text) setChangelog(text);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    document.title = siteName;
    setMeta("name", "description", siteDescription);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", siteName);
    setMeta("property", "og:title", siteName);
    setMeta("property", "og:description", siteDescription);
    setMeta("property", "og:url", siteUrl);
    setMeta("property", "og:locale", "en_US");
    setMeta("property", "og:image", siteBanner.url);
    setMeta("property", "og:image:width", String(siteBanner.width));
    setMeta("property", "og:image:height", String(siteBanner.height));
    setMeta("property", "og:image:alt", siteName);
    setMeta("name", "twitter:card", "summary_large_image");
  }, []);

  useEffect(() => {
    setMeta("name", "theme-color", themeColor);
  }, [themeColor]);

  return (
    <div className="app-root">
      <EntranceLoader />
      <div id="orb-field" className="orb-field" aria-hidden="true">
        <div className="wash" />
        <ActiveScene />
        {!lite && backdropChoice === "luminated" && (
          <Suspense fallback={null}>
            <LuminatedBackdrop />
          </Suspense>
        )}
        {!lite && starsOn && (
          <Suspense fallback={null}>
            <ShootingStars />
          </Suspense>
        )}
      </div>
      <div className="shell">
        <main className="main">
          <WindowLayer />
        </main>
        <Desktop />
      </div>
      <HuBar split={!customBar && barMode === "duo"} />
      <StatusBar />
      <ControlPanel changelog={changelog} />
      {onboarded && !setupOpen && hasSeason && (
        <Suspense fallback={null}>
          <SeasonBulletin />
        </Suspense>
      )}
      {setupOpen && <SetupWizard />}
      {aboutOpen && <AboutApp />}
      {perfEver && <PerfDialog initialOpen />}
    </div>
  );
}
