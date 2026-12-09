import { useEffect } from "react";
import SetSelect from "@/components/controls/SetSelect";
import { useLang } from "@/components/controls/LangSwitch";
import PanelCard from "@/components/layout/PanelCard";
import { useLocalized, type Localized } from "@/lib/i18n";
import {
  CYBER_SOUND_SCHEMES,
  playCyberSound,
  preloadAllSchemeDings,
  preloadCyberScheme,
  setCyberSoundOn,
  setCyberSoundScheme,
  useCyberSoundOn,
  useCyberSoundScheme,
  type CyberSoundScheme,
} from "./sound";

const ui: Localized<{
  title: string;
  about: string;
  tip: string;
  toggle: string;
  variant: string;
}> = {
  en: {
    title: "Sound scheme",
    about: "About Windows 7 sounds",
    tip: "Play classic Windows 7 system sounds for logon, alerts, completed tasks, and shut down. Turn the switch off to mute all system sounds.",
    toggle: "System sounds",
    variant: "Sound variant",
  },
  vi: {
    title: "Bộ âm thanh",
    about: "Về âm thanh Windows 7",
    tip: "Phát các âm thanh hệ thống Windows 7 cổ điển khi đăng nhập, thông báo, hoàn tất tác vụ và tắt máy. Tắt công tắc để tắt toàn bộ âm thanh hệ thống.",
    toggle: "Âm thanh hệ thống",
    variant: "Biến thể âm thanh",
  },
};

export default function CyberSoundControls() {
  const on = useCyberSoundOn();
  const scheme = useCyberSoundScheme();
  const lang = useLang();
  const t = useLocalized(ui);
  const options = CYBER_SOUND_SCHEMES.map((s) => ({
    key: s.key as CyberSoundScheme,
    label: s[lang],
  }));

  useEffect(() => {
    preloadCyberScheme(scheme, true);
    preloadAllSchemeDings();
  }, [scheme]);

  return (
    <PanelCard
      icon="volumeHigh"
      title={t.title}
      tip={t.tip}
      tipLabel={t.about}
      control={
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={t.toggle}
          className="theme-switch lite-switch"
          onClick={() => {
            const next = !on;
            setCyberSoundOn(next);
            if (next) {
              preloadCyberScheme(scheme, true);
              playCyberSound("ding", { force: true, interrupt: true });
            }
          }}
        >
          <span className="knob" aria-hidden="true" />
        </button>
      }
      off={!on}
    >
      <SetSelect
        value={scheme}
        options={options}
        onPick={(next) => {
          setCyberSoundScheme(next);
          preloadCyberScheme(next, true);
          if (on) playCyberSound("ding", { force: true, scheme: next, interrupt: true });
        }}
        label={t.variant}
      />
    </PanelCard>
  );
}
