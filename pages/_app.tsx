// CSS
import "allo-font/allo.css";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/background.css";
import "@/styles/fireworks.css";
import "@/styles/layout.css";
import "@/styles/components.css";
import "@/styles/pages.css";
import "@/styles/app.css";
import "@/styles/modes.css";
import "@/styles/themes.css";
import "@thefadedboi/photograph/styles.css";

import Head from "next/head";
import type { AppProps } from "next/app";
import { useEffect, useState } from "react";
import { Work_Sans, IBM_Plex_Sans, Momo_Signature, Space_Grotesk, Google_Sans_Code } from "next/font/google";
import HuBar from "@/components/layout/HuBar";
import StatusBar from "@/components/layout/StatusBar";
import { useBarMode } from "@/components/controls/BarMode";
import { siteName, siteUrl, siteBanner, siteDescription } from "@/lib/configs/site.config";
import SeasonBulletin from "@/components/controls/SeasonBulletin";
import PerfDialog from "@/components/content/PerfDialog";
import EntranceLoader from "@/components/layout/EntranceLoader";
import useTips from "@/lib/functions/useTips";
import useCyberScrollbars from "@/lib/functions/useCyberScrollbars";
import { useThemeColor } from "@/lib/functions/useThemeColor";
import ControlPanel from "@/components/layout/ControlPanel";
import ShootingStars from "@/components/layout/ShootingStars";
import LuminatedBackdrop from "@/components/layout/LuminatedBackdrop";
import { LangProvider } from "@/components/controls/LangSwitch";
import PageStackTransition from "@/components/layout/PageStackTransition";
import Desktop from "@/components/layout/Desktop";
import SetupWizard from "@/components/content/SetupWizard";
import AboutApp from "@/components/content/AboutApp";
import { SETUP_KEY, useSysOpen } from "@/lib/sysWindows";
import WindowManager, { WindowLayer } from "@/components/layout/WindowManager";
import { epilogue, spaceMono } from "@/components/themes/elegant/font";
import { notoSerif, notoSerifJP } from "@/components/themes/bloom/font";
import { useLookTheme } from "@/lib/look";
import { handjet } from "@/components/themes/mono/font";

const display = Work_Sans({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap", variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-body" });
const script = Momo_Signature({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-script" });
const mono = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], display: "swap", variable: "--font-lang" });
const boxTitle = Google_Sans_Code({ subsets: ["latin", "latin-ext", "vietnamese"], weight: "300", display: "swap", variable: "--font-box-title" });

function ActiveScene() {
  const { scene: Scene } = useLookTheme();
  return Scene ? <Scene /> : null;
}

export default function App(props: AppProps) {
  return (
    <LangProvider>
      <WindowManager Component={props.Component} pageProps={props.pageProps}>
        <PageStackTransition>
          <AppShell {...props} />
        </PageStackTransition>
      </WindowManager>
    </LangProvider>
  );
}

function AppShell({ pageProps }: AppProps) {
  useTips();
  useCyberScrollbars();
  const barMode = useBarMode();
  const customBar = !!useLookTheme().customBar;
  const themeColor = useThemeColor();
  const changelog: string = (pageProps as { changelog?: string }).changelog ?? "";
  const setupOpen = useSysOpen("setup");
  const [onboarded, setOnboarded] = useState(false);
  useEffect(() => {
    try {
      setOnboarded(!!localStorage.getItem(SETUP_KEY) || !!localStorage.getItem("important-notice-seen"));
    } catch {}
  }, [setupOpen]);

  useEffect(() => {
    document.body.classList.add(display.variable, body.variable, script.variable, mono.variable, boxTitle.variable, spaceMono.variable, epilogue.variable, handjet.variable, notoSerif.variable, notoSerifJP.variable);
    return () => document.body.classList.remove(display.variable, body.variable, script.variable, mono.variable, boxTitle.variable, spaceMono.variable, epilogue.variable, handjet.variable, notoSerif.variable, notoSerifJP.variable);
  }, []);

  return (
    <div className={`app-root ${display.variable} ${body.variable} ${script.variable} ${mono.variable} ${boxTitle.variable} ${spaceMono.variable} ${epilogue.variable} ${handjet.variable} ${notoSerif.variable} ${notoSerifJP.variable}`}>
      <Head>
        <title>{`${siteName}`}</title>
        <meta name="description" content={siteDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/avatar.ico" />

        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:site_name" property="og:site_name" content={siteName} />
        <meta key="og:title" property="og:title" content={siteName} />
        <meta key="og:description" property="og:description" content={siteDescription} />
        <meta key="og:url" property="og:url" content={siteUrl} />
        <meta key="og:locale" property="og:locale" content="en_US" />
        <meta key="og:image" property="og:image" content={siteBanner.url} />
        <meta key="og:image:width" property="og:image:width" content={String(siteBanner.width)} />
        <meta key="og:image:height" property="og:image:height" content={String(siteBanner.height)} />
        <meta key="og:image:alt" property="og:image:alt" content={siteName} />
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />

        <meta name="theme-color" content={themeColor} />
      </Head>
      <EntranceLoader />
      <div id="orb-field" className="orb-field" aria-hidden="true">
        <div className="wash" />
        <ActiveScene />
        <LuminatedBackdrop />
        <ShootingStars />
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
      {onboarded && !setupOpen && <SeasonBulletin />}
      <SetupWizard />
      <AboutApp />
      <PerfDialog />
    </div>
  );
}
