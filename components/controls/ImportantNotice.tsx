import { useEffect, useState } from "react";
import { setLiteMode } from "./LiteMode";
import LangSwitch from "./LangSwitch";
import Icon from "../ui/Icons";
import { useGpu, type GpuTier } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { noticeUi as ui } from "@/lib/ui-strings";

const KEY = "important-notice-seen";

function isLinuxDesktop() {
  const ua = navigator.userAgent;
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? "";
  return (platform === "Linux" || /Linux/i.test(ua)) && !/Android|CrOS/i.test(ua);
}

export default function ImportantNotice() {
  const t = useLocalized(ui);
  const [show, setShow] = useState(false);
  const [linux, setLinux] = useState(false);
  const gpu = useGpu();
  const recs: Record<GpuTier, string> = { high: t.recHigh, mid: t.recMid, low: t.recLow };
  const wantsLite = gpu.tier === "low";

  useEffect(() => {
    setLinux(isLinuxDesktop());
    try {
      const osReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!localStorage.getItem(KEY) && !osReduced) setShow(true);
    } catch {}
  }, []);

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [show]);

  const choose = (reduce: boolean) => {
    setLiteMode(reduce);
    try { localStorage.setItem(KEY, "1"); } catch {}
    setShow(false);
    window.dispatchEvent(new Event("lite-mode-changed"));
  };

  if (!show) return null;

  return (
    <div className="notice-backdrop">
      <div
        className="glass important-notice"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="important-notice-title"
      >
        <div className="dialog-scroll">
          <div className="important-notice-head">
            <h2 id="important-notice-title" className="important-notice-title">
              {t.title}
            </h2>
            <LangSwitch />
          </div>

          <section className="notice-section">
            <h3 className="notice-section-heading">{t.motionHeading}</h3>
            <p>{t.motionBody}</p>
            <p className={`notice-rec notice-rec--${wantsLite ? "lite" : "default"}`}>
              <Icon name={wantsLite ? "caution" : "leaf"} size={16} />
              <span>
                {recs[gpu.tier]}
                {gpu.name && <span className="notice-rec-gpu"> ({gpu.name})</span>}
              </span>
            </p>
            <div className="notice-actions">
              <button
                type="button"
                className={`btn btn--small${wantsLite ? " btn--ghost" : ""}`}
                onClick={() => choose(false)}
              >
                {t.keepDefault}
              </button>
              <button
                type="button"
                className={`btn btn--small${wantsLite ? "" : " btn--ghost"}`}
                onClick={() => choose(true)}
              >
                {t.useLite}
              </button>
            </div>
          </section>

          <section className="notice-section">
            <h3 className="notice-section-heading">{t.blockerHeading}</h3>
            <p>{t.blockerBody}</p>
          </section>

          {linux && (
            <section className="notice-section">
              <h3 className="notice-section-heading">{t.videoHeading}</h3>
              <p>{t.videoBody}</p>
            </section>
          )}

          <p className="notice-footnote">{t.once}</p>
        </div>
      </div>
    </div>
  );
}
