import { useSyncExternalStore } from "react";
import { useLook } from "@/lib/look";
import { homeStatus } from "@/lib/configs/home.config";
import { createSetting } from "@/lib/setting";
import { useLocalized, type Localized } from "@/lib/i18n";
import PanelCard from "@/components/layout/PanelCard";
import XmasArt from "./xmas-art";

const FROM = 12 * 100 + 10;
const TO = 1 * 100 + 6;
export const XMAS_KEY = "snowy-xmas";
const SEASON_ATTR = "data-xmas-season";
const ON_ATTR = "data-xmas";

export const xmasInit = `(function(){try{var p=new Intl.DateTimeFormat("en-US",{timeZone:${JSON.stringify(homeStatus.timezone)},month:"numeric",day:"numeric"}).formatToParts(new Date()),m=0,d=0;for(var i=0;i<p.length;i++){if(p[i].type==="month")m=+p[i].value;if(p[i].type==="day")d=+p[i].value;}var k=m*100+d;if(k>=${FROM}||k<=${TO}){var r=document.documentElement,on=true;r.setAttribute("${SEASON_ATTR}","");try{on=localStorage.getItem(${JSON.stringify(XMAS_KEY)})!=="0";}catch(e){}if(on)r.setAttribute("${ON_ATTR}","");}}catch(e){}})();`;

const root = () => document.documentElement;

const xmasSetting = createSetting<boolean>({
  key: XMAS_KEY,
  event: "snowy-xmas-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
  apply: (v) => root().toggleAttribute(ON_ATTR, v && root().hasAttribute(SEASON_ATTR)),
});

const watchRoot = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(root(), { attributes: true, attributeFilter: [ON_ATTR, SEASON_ATTR] });
  return () => mo.disconnect();
};
const isXmas = () => root().hasAttribute(ON_ATTR);
const isSeason = () => root().hasAttribute(SEASON_ATTR);

const ui: Localized<{ title: string; tip: string; about: string }> = {
  en: {
    title: "Christmas decorations",
    tip: "A tree, string lights, a warmer sky and gift-wrapped cards, from 10 December to 6 January.",
    about: "About Christmas decorations",
  },
  vi: {
    title: "Trang trí Giáng Sinh",
    tip: "Cây thông, dây đèn, bầu trời ấm hơn và thẻ gói quà, từ 10/12 đến 6/1.",
    about: "Về trang trí Giáng Sinh",
  },
};

export function XmasControls() {
  const t = useLocalized(ui);
  const season = useSyncExternalStore(watchRoot, isSeason, () => false);
  const on = xmasSetting.use();
  if (!season) return null;
  return (
    <PanelCard
      icon="gift"
      title={t.title}
      tip={t.tip}
      tipLabel={t.about}
      control={
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={t.title}
          className="theme-switch lite-switch"
          onClick={() => xmasSetting.set(!on)}
        >
          <span className="knob" aria-hidden="true" />
        </button>
      }
    />
  );
}

export default function SnowyXmas() {
  const on = useSyncExternalStore(watchRoot, isXmas, () => false);
  const look = useLook();
  return on && look === "snowy" ? <XmasArt /> : null;
}
