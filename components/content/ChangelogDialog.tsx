import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { playCyberSound } from "../themes/cyber/sound";

interface Platform { name: string; lines: string[] }

function parseChangelog(md: string) {
  const intro: string[] = [];
  const platforms: Platform[] = [];
  for (const line of md.replace(/\r/g, "").split("\n")) {
    if (line.startsWith("## ")) platforms.push({ name: line.slice(3).trim(), lines: [] });
    else if (platforms.length) platforms[platforms.length - 1].lines.push(line);
    else intro.push(line);
  }
  return { intro, platforms };
}

function renderLines(lines: string[]) {
  let inRelease = false;
  return lines.map((line, i) => {
    if (line.startsWith("#### ")) {
      const m = line.match(/\[([^\]]+)\]/);
      const v = m ? m[1] : line.slice(5).trim();
      return (
        <h4 key={i} className={`cl-version${inRelease ? "" : " cl-version--accent"}`}>
          ✦ {/^\d/.test(v) ? `v${v}` : v}
        </h4>
      );
    }
    if (line.startsWith("### ")) {
      inRelease = true;
      return <h3 key={i} className="cl-release">{line.slice(4)}</h3>;
    }
    if (line.startsWith("# ")) return null;
    if (line.startsWith("- ")) return <li key={i}>{line.slice(2)}</li>;
    if (line.trim() === "") return null;
    return <p key={i}>{line}</p>;
  });
}

interface ChangelogDialogProps { open: boolean; onClose: () => void; changelog: string }
export default function ChangelogDialog({ open, onClose, changelog }: ChangelogDialogProps) {
  const { intro, platforms } = useMemo(() => parseChangelog(changelog), [changelog]);
  const [tab, setTab] = useState(0);

  useEffect(() => { if (open) setTab(0); }, [open]);

  useEffect(() => {
    if (!open) return;
    playCyberSound("ding");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  if (!open) return null;
  const active = platforms[Math.min(tab, platforms.length - 1)];
  return createPortal(
    <div className="notice-backdrop" onClick={onClose}>
      <div className="glass changelog-dialog" role="dialog" aria-modal="true"
        aria-label="Changelog" onClick={(e) => e.stopPropagation()}>
        <h2>Changelog</h2>
        {!changelog ? (
          <div className="changelog-body"><p>No changelog yet.</p></div>
        ) : !platforms.length ? (
          <div className="changelog-body">{renderLines(intro)}</div>
        ) : (
          <>
            {renderLines(intro)}
            {platforms.length > 1 && (
              <div
                className="cz-tabs cl-tabs"
                role="tablist"
                aria-label="Platforms"
                style={{ "--cz-tab": platforms.indexOf(active), "--cz-tabs": platforms.length } as CSSProperties}
              >
                {platforms.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    role="tab"
                    id={`cl-tab-${i}`}
                    aria-selected={p === active}
                    aria-controls="cl-body"
                    className={`cz-tab${p === active ? " cz-tab--on" : ""}`}
                    onClick={() => setTab(i)}
                  >
                    <span className="cz-tab-label">{p.name}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="changelog-body" id="cl-body" key={active.name}
              role="tabpanel" aria-labelledby={`cl-tab-${platforms.indexOf(active)}`}>
              {renderLines(active.lines)}
            </div>
          </>
        )}
        <button type="button" className="btn btn--small" onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body
  );
}
