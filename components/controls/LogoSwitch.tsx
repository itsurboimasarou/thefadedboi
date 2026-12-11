import { useEffect, useState } from "react";
import { useLocalized } from "@/lib/i18n";
import { logoUi as ui } from "@/lib/ui-strings";
import { createSetting } from "@/lib/setting";
import { getLogoList, peekLogoList, preloadImage, preloadLogos } from "@/lib/imagePreload";

const EVT = "logo-change";
const KEY = "logo-custom";

const logoSetting = createSetting<string | null>({
  key: KEY,
  event: EVT,
  fallback: null,
  parse: (raw) => raw,
  serialize: (file) => file,
  apply: (file) => {
    const root = document.documentElement;
    if (file) {
      preloadImage(`/logos/${file}`, "high");
      root.style.setProperty("--logo-custom", `url(/logos/${file})`);
      root.dataset.customLogo = "1";
    } else {
      root.style.removeProperty("--logo-custom");
      delete root.dataset.customLogo;
    }
  },
});

export const getLogo = logoSetting.get;
export const setLogo = logoSetting.set;
export const useLogo = logoSetting.use;

function nameOf(file: string) {
  return file.replace(/\.[^.]+$/, "").replace(/_/g, " ");
}

export default function LogoSwitch() {
  const t = useLocalized(ui);
  const active = useLogo();
  const [files, setFiles] = useState<string[]>(() => peekLogoList() ?? []);

  useEffect(() => {
    preloadLogos(true);
    if (peekLogoList()) return;
    let live = true;
    void getLogoList().then((list) => {
      if (live) setFiles(list);
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="logo-grid" role="group" aria-label={t.logo}>
      <button
        type="button"
        className={`logo-option${!active ? " logo-option--on" : ""}`}
        aria-pressed={!active}
        onClick={() => setLogo(null)}
      >
        <span className="logo-option-swatch logo-option-swatch--default" aria-hidden="true" />
        <span>{t.default}</span>
      </button>
      {files.map((f) => (
        <button
          key={f}
          type="button"
          className={`logo-option${active === f ? " logo-option--on" : ""}`}
          aria-pressed={active === f}
          onClick={() => setLogo(f)}
        >
          <img src={`/logos/${f}`} alt="" className="logo-option-swatch" width={36} height={36} loading="eager" decoding="sync" />
          <span>{nameOf(f)}</span>
        </button>
      ))}
      {files.length === 0 && (
        <p className="logo-grid-empty">{t.noLogos}</p>
      )}
    </div>
  );
}
