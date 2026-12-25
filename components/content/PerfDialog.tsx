import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icons";
import { setLiteMode } from "../controls/LiteMode";
import {
  PERF_DIALOG_EVT,
  PERF_ICONS,
  openPerfDialog,
  setPerfMeasure,
  usePerf,
  usePerfMeasure,
  type GpuTier,
  type PerfStatus,
} from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { perfUi as ui } from "@/lib/ui-strings";
import { useLang } from "../controls/LangSwitch";
import { useLookTheme } from "@/lib/look";
import { playCyberSound } from "../themes/cyber/sound";

const TIERS: GpuTier[] = ["high", "mid", "low"];
const COST_BARS = [1, 2, 3, 4, 5] as const;

export { openPerfDialog };

function formatLoad(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export default function PerfDialog({ initialOpen = false }: { initialOpen?: boolean }) {
  const t = useLocalized(ui);
  const lang = useLang();
  const sky = useLookTheme().sky;
  const costText = (key: keyof typeof t.costs) => (key === "stars" && sky ? sky.ui[lang].cost : t.costs[key]);
  const [open, setOpen] = useState(initialOpen);
  const { status, gpu, lite, load, good, fine, items } = usePerf();
  const measuring = usePerfMeasure();

  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener(PERF_DIALOG_EVT, h);
    return () => window.removeEventListener(PERF_DIALOG_EVT, h);
  }, []);

  useEffect(() => {
    if (!open) return;
    playCyberSound("ding");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const labels: Record<PerfStatus, string> = {
    good: t.good,
    fine: t.fine,
    overloaded: t.overloaded,
    unmeasured: t.unmeasured,
    off: t.off,
  };
  const summaries: Record<PerfStatus, string> = {
    good: t.sumGood,
    fine: t.sumFine,
    overloaded: t.sumOver,
    unmeasured:
      gpu.unmeasured === "software"
        ? t.sumUnmeasuredSoftware
        : gpu.unmeasured === "firefox"
          ? t.sumFirefox
          : t.sumUnmeasuredMac,
    off: t.sumOff,
  };
  const tiers: Record<GpuTier, string> = { high: t.tierHigh, mid: t.tierMid, low: t.tierLow };
  const notes: Record<GpuTier, string> = { high: t.noteHigh, mid: t.noteMid, low: t.noteLow };
  const scale = fine * 1.3;
  const at = (v: number) => `${Math.min(100, (v / scale) * 100)}%`;
  const suggested = items.filter((i) => i.suggested);
  const measured = status !== "unmeasured" && status !== "off";
  const showUseLite = !lite && (measured ? status !== "good" : gpu.unmeasured === "software");

  return createPortal(
    <div className="notice-backdrop" onClick={() => setOpen(false)}>
      <div
        className="glass changelog-dialog perf-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialog-scroll perf-scroll">
          <header className="perf-dialog-head">
            <div className="perf-dialog-title">
              <h2>{t.title}</h2>
            </div>
            <button
              type="button"
              className="panel-icon-btn perf-close-btn"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              data-tip={t.close}
              autoFocus
            >
              <Icon name="close" size={16} />
            </button>
          </header>

          <section className={`perf-hero perf--${status}`}>
            <div className="perf-hero-top">
              <span className="perf-hero-badge" aria-hidden="true">
                <Icon name={PERF_ICONS[status]} size={20} weight="Filled" />
              </span>
              <div className="perf-hero-copy">
                <div className="perf-hero-row">
                  <strong className="perf-hero-status">{labels[status]}</strong>
                  {measured && (
                    <span className="perf-score" title={t.loadLabel}>
                      <span className="perf-score-val">{formatLoad(load)}</span>
                      <span className="perf-score-sep">/</span>
                      <span className="perf-score-max">{formatLoad(good)}</span>
                    </span>
                  )}
                </div>
                <p className="perf-summary">{lite && measured ? t.sumLite : summaries[status]}</p>
              </div>
            </div>

            {measured && (
              <div className="perf-meter-wrap">
                <div
                  className="perf-meter"
                  role="img"
                  aria-label={`${t.loadLabel}: ${labels[status]}`}
                  style={{ "--good": at(good), "--fine": at(fine), "--load": at(load) } as CSSProperties}
                >
                  <span className="perf-meter-tick" style={{ left: at(good) }} aria-hidden="true" />
                  <span className="perf-meter-tick" style={{ left: at(fine) }} aria-hidden="true" />
                  <span className={`perf-meter-mark perf--${status}`} />
                </div>
                <div className="perf-meter-labels" aria-hidden="true">
                  <span className={status === "good" ? "perf-meter-label--on perf--good" : undefined}>{t.good}</span>
                  <span className={status === "fine" ? "perf-meter-label--on perf--fine" : undefined}>{t.fine}</span>
                  <span className={status === "overloaded" ? "perf-meter-label--on perf--overloaded" : undefined}>
                    {t.overloaded}
                  </span>
                </div>
              </div>
            )}
          </section>

          <section className={`perf-card perf-info${gpu.tiered ? ` perf-gpu--${gpu.tier}` : ""}`}>
            <div className="perf-card-head">
              <h3 className="perf-card-title">
                <Icon name="gpu" size={15} weight="Filled" />
                {t.info}
              </h3>
            </div>

            <dl className="perf-facts">
              <div className="perf-fact">
                <dt>{t.graphics}</dt>
                <dd className="perf-gpu-name">{gpu.name ?? t.unknownGpu}</dd>
              </div>
              <div className="perf-fact">
                <dt>{t.renderer}</dt>
                <dd className="perf-renderer">{gpu.renderer ?? t.unknownGpu}</dd>
              </div>
            </dl>

            {gpu.tiered && (
              <ul className="perf-legend" aria-label={t.info}>
                {TIERS.map((tier) => (
                  <li
                    key={tier}
                    className={`perf-legend-item perf-gpu--${tier}${tier === gpu.tier ? " perf-legend-item--on" : ""}`}
                  >
                    <span className="perf-legend-dot" aria-hidden="true" />
                    {tiers[tier]}
                  </li>
                ))}
              </ul>
            )}

            {gpu.generic && (
              <div className="perf-callout">
                <Icon name="info" size={14} />
                <p>{t.sumGenericMac}</p>
              </div>
            )}
          </section>

          {measured && (
            <>
              <section className="perf-card perf-effects">
                <div className="perf-card-head">
                  <h3 className="perf-card-title">
                    <Icon name="layers" size={15} weight="Filled" />
                    {t.costing}
                  </h3>
                  <span className="perf-count">{items.length}</span>
                </div>

                {items.length === 0 ? (
                  <p className="perf-empty">
                    <Icon name="check" size={15} />
                    <span>{t.none}</span>
                  </p>
                ) : (
                  <ul className="perf-list">
                    {items.map((i) => {
                      const level = Math.min(5, Math.max(1, Math.round(i.cost)));
                      return (
                        <li key={i.key} className={`perf-item${i.suggested ? " perf-item--suggested" : ""}`}>
                          <span className="perf-item-name">{costText(i.key)[0]}</span>
                          <span className="perf-bars" aria-hidden="true" data-level={level}>
                            {COST_BARS.map((n) => (
                              <span key={n} className={`perf-bar${n <= level ? " perf-bar--on" : ""}`} />
                            ))}
                          </span>
                          {i.suggested && <span className="perf-item-tip">{costText(i.key)[1]}</span>}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {suggested.length > 0 && <p className="perf-hint">{t.suggest}</p>}
              </section>

              <section className="perf-card perf-chip-note">
                <div className="perf-card-head">
                  <h3 className="perf-card-title">
                    <Icon name="chip" size={15} weight="Filled" />
                    {t.onThisChip}
                  </h3>
                </div>
                <p className="perf-chip-body">{notes[gpu.tier]}</p>
              </section>

              <p className="notice-footnote perf-footnote">{t.estimate}</p>
            </>
          )}

          <footer className="perf-foot">
            <label className="perf-toggle">
              <span>{t.measure}</span>
              <button
                type="button"
                role="switch"
                aria-checked={gpu.unmeasured ? false : measuring}
                aria-label={t.measure}
                className="theme-switch lite-switch"
                disabled={!!gpu.unmeasured}
                onClick={() => setPerfMeasure(!measuring)}
              >
                <span className="knob" aria-hidden="true" />
              </button>
            </label>
            {showUseLite && (
              <div className="perf-actions">
                <button
                  type="button"
                  className="btn btn--small btn--ghost"
                  onClick={() => setLiteMode(true)}
                >
                  {t.useLite}
                </button>
              </div>
            )}
          </footer>
        </div>
      </div>
    </div>,
    document.body
  );
}
