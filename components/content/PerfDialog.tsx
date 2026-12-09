import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icons";
import { setLiteMode } from "../controls/LiteMode";
import { PERF_DIALOG_EVT, PERF_ICONS, openPerfDialog, setPerfMeasure, usePerf, usePerfMeasure, type GpuTier, type PerfStatus } from "@/lib/perf";
import { useLocalized } from "@/lib/i18n";
import { perfUi as ui } from "@/lib/ui-strings";
import { useLang } from "../controls/LangSwitch";
import { useLookTheme } from "@/lib/look";
import { playCyberSound } from "../themes/cyber/sound";

const TIERS: GpuTier[] = ["high", "mid", "low"];

export { openPerfDialog };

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
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const labels: Record<PerfStatus, string> = { good: t.good, fine: t.fine, overloaded: t.overloaded, unmeasured: t.unmeasured, off: t.off };
  const summaries: Record<PerfStatus, string> = { good: t.sumGood, fine: t.sumFine, overloaded: t.sumOver, unmeasured: gpu.unmeasured === "software" ? t.sumUnmeasuredSoftware : t.sumUnmeasuredMac, off: t.sumOff };
  const tiers: Record<GpuTier, string> = { high: t.tierHigh, mid: t.tierMid, low: t.tierLow };
  const notes: Record<GpuTier, string> = { high: t.noteHigh, mid: t.noteMid, low: t.noteLow };
  const scale = fine * 1.3;
  const at = (v: number) => `${Math.min(100, (v / scale) * 100)}%`;
  const suggested = items.filter((i) => i.suggested);
  const measured = status !== "unmeasured" && status !== "off";

  return createPortal(
    <div className="notice-backdrop" onClick={() => setOpen(false)}>
      <div
        className="glass changelog-dialog perf-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialog-scroll">
          <div className="perf-dialog-head">
            <h2>{t.title}</h2>
            <span className={`perf perf--pill perf--${status}`}>
              <Icon name={PERF_ICONS[status]} size={14} />
              <span className="perf-label">{labels[status]}</span>
            </span>
          </div>

          <div className="perf-toggle">
            <span>{t.measure}</span>
            <button
              type="button"
              role="switch"
              aria-checked={measuring}
              aria-label={t.measure}
              className="theme-switch lite-switch"
              onClick={() => setPerfMeasure(!measuring)}
            >
              <span className="knob" aria-hidden="true" />
            </button>
          </div>

          <section className="perf-info">
            <h3 className="notice-section-heading">{t.info}</h3>
            <dl className={`perf-facts${gpu.tiered ? ` perf-gpu--${gpu.tier}` : ""}`}>
              <div>
                <dt>{t.graphics}</dt>
                <dd className="perf-gpu-name">{gpu.name ?? t.unknownGpu}</dd>
              </div>
              <div>
                <dt>{t.renderer}</dt>
                <dd>{gpu.renderer ?? t.unknownGpu}</dd>
              </div>
            </dl>
            {gpu.tiered && (
            <ul className="perf-legend">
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
          </section>

          <p className="perf-summary">{lite && measured ? t.sumLite : summaries[status]}</p>
          {gpu.generic && <p className="perf-hint">{t.sumGenericMac}</p>}
          {gpu.generalized && <p className="perf-hint">{t.sumFirefox}</p>}

          {measured && (
          <div
            className="perf-meter"
            role="img"
            aria-label={`${t.loadLabel}: ${labels[status]}`}
            style={{ "--good": at(good), "--fine": at(fine), "--load": at(load) } as CSSProperties}
          >
            <span className={`perf-meter-mark perf--${status}`} />
          </div>
          )}

          {measured && (
          <>
          <section className="notice-section">
            <h3 className="notice-section-heading">{t.costing}</h3>
            {items.length === 0 ? (
              <p>{t.none}</p>
            ) : (
              <ul className="perf-list">
                {items.map((i) => (
                  <li key={i.key} className={`perf-item${i.suggested ? " perf-item--suggested" : ""}`}>
                    <span className="perf-item-name">{costText(i.key)[0]}</span>
                    <span className="perf-item-cost" aria-hidden="true">
                      {"●".repeat(Math.max(1, Math.round(i.cost)))}
                    </span>
                    {i.suggested && <span className="perf-item-tip">{costText(i.key)[1]}</span>}
                  </li>
                ))}
              </ul>
            )}
            {suggested.length > 0 && <p className="perf-hint">{t.suggest}</p>}
          </section>

          <section className="notice-section">
            <h3 className="notice-section-heading">{t.onThisChip}</h3>
            <p>{notes[gpu.tier]}</p>
          </section>
          </>
          )}

          {measured && <p className="notice-footnote">{t.estimate}</p>}

          <div className="notice-actions perf-actions">
            {!lite && (measured ? status !== "good" : gpu.unmeasured === "software") && (
              <button
                type="button"
                className="btn btn--small btn--ghost"
                onClick={() => setLiteMode(true)}
              >
                {t.useLite}
              </button>
            )}
            <button type="button" className="btn btn--small" onClick={() => setOpen(false)} autoFocus>
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
