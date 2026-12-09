import { accentSets } from "@/lib/configs/accents.config";
import { useLocalized } from "@/lib/i18n";
import { controlPanelUi, lookUi } from "@/lib/ui-strings";
import { setPageColors, useLookTheme, useThemeAccent } from "@/lib/look";
import { reapplyAccentForTheme, setAccentSetKey, useAccentSet } from "./AccentSwitch";
import { reapplyThemeMode } from "./ThemeToggle";
import SetSelect from "./SetSelect";

const BY_THEME = "by-theme";

export default function AccentSetSwitch() {
  const t = useLocalized(lookUi);
  const c = useLocalized(controlPanelUi);
  const set = useAccentSet();
  const theme = useLookTheme();
  const byTheme = !!useThemeAccent();
  const options = [
    ...(theme.accent ? [{ key: BY_THEME, label: t.byTheme }] : []),
    ...accentSets.map((s) => ({ key: s.key, label: s.label })),
  ];
  return (
    <SetSelect
      value={byTheme ? BY_THEME : set.key}
      options={options}
      onPick={(key) => {
        if (key === BY_THEME) {
          setPageColors(false);
          reapplyAccentForTheme();
          return;
        }
        if (theme.accent) {
          setPageColors(true);
          reapplyThemeMode();
        }
        setAccentSetKey(key);
      }}
      label={c.colorSets}
    />
  );
}
