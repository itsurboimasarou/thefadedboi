import SetSelect from "./SetSelect";
import { useLang } from "./LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { cyberSoundUi as ui } from "@/lib/ui-strings";
import {
  CYBER_SOUND_SCHEMES,
  playCyberSound,
  setCyberSoundOn,
  setCyberSoundScheme,
  useCyberSoundOn,
  useCyberSoundScheme,
  type CyberSoundScheme,
} from "../themes/cyber/sound";

export function CyberSoundToggle() {
  const on = useCyberSoundOn();
  const t = useLocalized(ui);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={t.toggle}
      className="theme-switch lite-switch"
      onClick={() => {
        const next = !on;
        setCyberSoundOn(next);
        if (next) playCyberSound("ding", { force: true, interrupt: true });
      }}
    >
      <span className="knob" aria-hidden="true" />
    </button>
  );
}

export function CyberSoundVariantSelect() {
  const on = useCyberSoundOn();
  const scheme = useCyberSoundScheme();
  const lang = useLang();
  const t = useLocalized(ui);
  const options = CYBER_SOUND_SCHEMES.map((s) => ({
    key: s.key as CyberSoundScheme,
    label: s[lang],
  }));

  return (
    <SetSelect
      value={scheme}
      options={options}
      onPick={(next) => {
        setCyberSoundScheme(next);
        if (on) playCyberSound("ding", { force: true, scheme: next, interrupt: true });
      }}
      label={t.variant}
    />
  );
}
