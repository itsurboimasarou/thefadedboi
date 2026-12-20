import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Icon from "../ui/Icons";
import SysWindow from "../layout/SysWindow";
import ConfirmDialog from "./ConfirmDialog";
import { EntranceMark } from "../layout/EntranceLoader";
import LangSwitch from "../controls/LangSwitch";
import ThemeToggle from "../controls/ThemeToggle";
import { MotionLevelChoice } from "../controls/MotionLevel";
import { setLiteMode, useLiteMode } from "../controls/LiteMode";
import { site as siteConfig, siteName } from "@/lib/configs/site.config";
import { homeEyebrow } from "@/lib/configs/home.config";
import { gpuHiddenByBrowser, useGpu, type GpuTier } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { homePageUi, motionLevelUi, noticeUi, setupUi as ui } from "@/lib/ui-strings";
import { SETUP_KEY, closeSys, openSys, useSysOpen } from "@/lib/sysWindows";
import { afterEntrance } from "@/lib/functions/afterEntrance";
import { useWindowed } from "@/lib/functions/useWindowed";
import { playCyberSound } from "../themes/cyber/sound";

const NOTICE_KEY = "important-notice-seen";

const STEPS = ["welcome", "prefs", "motion", "desktop", "done"] as const;
type Step = (typeof STEPS)[number];
const TOUR: Step[] = ["prefs", "motion", "desktop"];

const StepCtx = createContext({ n: 0, of: TOUR.length });

function isLinuxDesktop() {
  const ua = navigator.userAgent;
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? "";
  return (platform === "Linux" || /Linux/i.test(ua)) && !/Android|CrOS/i.test(ua);
}

export default function SetupWizard() {
  const open = useSysOpen("setup");

  useEffect(() => {
    let seen = true;
    try {
      seen = !!localStorage.getItem(SETUP_KEY) || !!localStorage.getItem(NOTICE_KEY);
    } catch {}
    if (seen) return;
    return afterEntrance(() => openSys("setup"));
  }, []);

  return open ? <Wizard /> : null;
}

function Wizard() {
  const t = useLocalized(ui);
  const [at, setAt] = useState(0);
  const [skipOpen, setSkipOpen] = useState(false);
  const step: Step = STEPS[at];
  const last = at === STEPS.length - 1;
  const n = TOUR.indexOf(step) + 1;

  useEffect(() => {
    if (step === "done") playCyberSound("error");
  }, [step]);

  const finish = useCallback(() => {
    try {
      localStorage.setItem(SETUP_KEY, "1");
      localStorage.setItem(NOTICE_KEY, "1");
    } catch {}
    closeSys("setup");
  }, []);

  useEffect(() => {
    if (skipOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (last) finish();
      else setSkipOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skipOpen, last, finish]);

  const footer = (
    <div className="setup-foot">
      {n ? (
        <p className="setup-dots" aria-label={t.step(n, TOUR.length)}>
          {TOUR.map((s) => (
            <span key={s} className={s === step ? "setup-dot setup-dot--on" : "setup-dot"} />
          ))}
        </p>
      ) : (
        <span aria-hidden="true" />
      )}
      <div className="setup-actions">
        {!last && (
          <button type="button" className="text-btn" onClick={() => setSkipOpen(true)}>
            {t.skip}
          </button>
        )}
        {at > 0 && (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setAt(at - 1)}>
            {t.back}
          </button>
        )}
        <button type="button" className="btn btn--small" onClick={() => (last ? finish() : setAt(at + 1))}>
          {last ? t.finish : at === 0 ? t.start : t.next}
          {!last && <Icon name="chevronRight" size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <SysWindow icon="spark" title={t.title} onClose={() => setSkipOpen(true)} closable={false} modal fixed className="setup-window" footer={footer}>
        <StepCtx.Provider value={{ n, of: TOUR.length }}>
          <div key={step} className={`setup-step setup-step--${step}`}>
            {step === "welcome" && <Welcome />}
            {step === "prefs" && <Prefs />}
            {step === "motion" && <Motion />}
            {step === "desktop" && <Desktop />}
            {step === "done" && <Done onAbout={() => { finish(); openSys("about"); }} />}
          </div>
        </StepCtx.Provider>
      </SysWindow>
      <ConfirmDialog
        open={skipOpen}
        title={t.skipTitle}
        message={t.skipBody}
        confirmLabel={t.skipConfirm}
        cancelLabel={t.skipCancel}
        onConfirm={() => {
          setSkipOpen(false);
          finish();
        }}
        onClose={() => setSkipOpen(false)}
      />
    </>
  );
}

function Welcome() {
  const t = useLocalized(ui);
  const home = useLocalized(homePageUi);
  const site = useLocalized(siteConfig);
  return (
    <div className="setup-welcome">
      <div className="setup-mark" aria-hidden="true">
        <EntranceMark />
      </div>
      <p className="eyebrow setup-eyebrow">{homeEyebrow}</p>
      <h1 className="setup-greeting">
        {home.greeting} <span className="gradient-text">{siteName}</span>
      </h1>
      <p className="setup-tagline">{site.tagline}</p>
      <div className="setup-welcome-lang">
        <span className="setup-welcome-lang-label">
          <Icon name="globe" size={16} />
          {t.language}
        </span>
        <LangSwitch />
      </div>
    </div>
  );
}

function StepHead({ icon, title, body }: { icon: string; title: string; body?: string }) {
  const t = useLocalized(ui);
  const { n, of } = useContext(StepCtx);
  return (
    <header className="setup-head">
      <p className="setup-kicker">
        <Icon name={icon} size={15} weight="Filled" />
        {t.step(n, of)}
      </p>
      <h2 className="setup-title">{title}</h2>
      {body && <p className="setup-body">{body}</p>}
    </header>
  );
}

function Prefs() {
  const t = useLocalized(ui);
  const m = useLocalized(motionLevelUi);
  return (
    <>
      <StepHead icon="paintbrush" title={t.prefsTitle} body={t.prefsBody} />
      <dl className="setup-prefs">
        <div>
          <dt>
            <Icon name="themeAuto" size={16} />
            {t.appearance}
          </dt>
          <dd>
            <ThemeToggle />
          </dd>
        </div>
        <div className="setup-prefs-motion">
          <dt>
            <Icon name="playDotted" size={16} />
            {m.title}
          </dt>
          <dd>
            <MotionLevelChoice />
          </dd>
        </div>
      </dl>
      <p className="setup-note">{t.prefsMore}</p>
    </>
  );
}

function Motion() {
  const n = useLocalized(noticeUi);
  const gpu = useGpu();
  const lite = useLiteMode();
  const [linux, setLinux] = useState(false);
  useEffect(() => setLinux(isLinuxDesktop()), []);
  const recs: Record<GpuTier, string> = { high: n.recHigh, mid: n.recMid, low: n.recLow };
  const showRec = !gpuHiddenByBrowser(gpu);
  const wantsLite = gpu.tier === "low";

  const choose = (reduce: boolean) => {
    setLiteMode(reduce);
    window.dispatchEvent(new Event("lite-mode-changed"));
  };

  return (
    <>
      <StepHead icon="leaf" title={n.motionHeading} body={n.motionBody} />
      {showRec && (
        <p className={`notice-rec notice-rec--${wantsLite ? "lite" : "default"}`}>
          <Icon name={wantsLite ? "caution" : "leaf"} size={16} />
          <span>
            {recs[gpu.tier]}
            {gpu.name && <span className="notice-rec-gpu"> ({gpu.name})</span>}
          </span>
        </p>
      )}
      <div className="setup-choice" role="radiogroup" aria-label={n.motionHeading}>
        <button type="button" role="radio" aria-checked={!lite} className="setup-option" onClick={() => choose(false)}>
          <Icon name="spark" size={18} />
          {n.keepDefault}
        </button>
        <button type="button" role="radio" aria-checked={lite} className="setup-option" onClick={() => choose(true)}>
          <Icon name="leaf" size={18} />
          {n.useLite}
        </button>
      </div>
      <section className="setup-aside">
        <h3>{n.blockerHeading}</h3>
        <p>{n.blockerBody}</p>
      </section>
      {linux && (
        <section className="setup-aside">
          <h3>{n.videoHeading}</h3>
          <p>{n.videoBody}</p>
        </section>
      )}
    </>
  );
}

function Desktop() {
  const t = useLocalized(ui);
  const windowed = useWindowed();
  const tips: { icon: string; text: [string, string] }[] = [
    { icon: "home", text: t.tipApps },
    windowed ? { icon: "os", text: t.tipWindows } : { icon: "fullscreen", text: t.tipFull },
    windowed ? { icon: "shrink", text: t.tipMinimize } : { icon: "home", text: t.tipHome },
    { icon: "borderAll", text: t.tipMenu },
    { icon: "gear", text: t.tipControls },
  ];
  return (
    <>
      <StepHead icon="os" title={t.desktopTitle} body={t.desktopBody} />
      <ul className="setup-tips">
        {tips.map(({ icon, text: [title, body] }) => (
          <li key={title}>
            <span className="setup-tip-icon" aria-hidden="true">
              <Icon name={icon} size={18} weight="Filled" />
            </span>
            <div>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Done({ onAbout }: { onAbout: () => void }) {
  const t = useLocalized(ui);
  return (
    <div className="setup-done">
      <span className="setup-done-icon" aria-hidden="true">
        <Icon name="check" size={52} weight="Filled" />
      </span>
      <h2 className="setup-title">{t.doneTitle}</h2>
      <p className="setup-body">{t.doneBody}</p>
      <button type="button" className="text-btn" onClick={onAbout}>
        <Icon name="info" size={15} />
        {t.openAbout}
      </button>
    </div>
  );
}
